export class SecretStoreError extends Error {
  constructor(message) {
    super(message);
    this.name = "SecretStoreError";
  }
}

export class EnvironmentSecretProvider {
  constructor({ env = process.env } = {}) {
    this.env = env;
  }

  async get(name) {
    return Object.hasOwn(this.env, name) ? this.env[name] : null;
  }

  async set(name, value) {
    this.env[name] = value;
  }

  async delete(name) {
    return delete this.env[name];
  }
}

export class SecretStore {
  constructor({ provider = new EnvironmentSecretProvider(), providerId = "environment" } = {}) {
    if (!provider || typeof provider.get !== "function") {
      throw new SecretStoreError("A secret provider is required");
    }
    this.provider = provider;
    this.providerId = providerId;
  }

  async get(name) {
    this._requireName(name);
    return this.provider.get(name);
  }

  async set(name, value) {
    this._requireName(name);
    if (typeof value !== "string" || value.length === 0) {
      throw new SecretStoreError("Secret value is required");
    }
    if (typeof this.provider.set !== "function") {
      throw new SecretStoreError("Secret provider does not support writes");
    }
    await this.provider.set(name, value);
  }

  async delete(name) {
    this._requireName(name);
    if (typeof this.provider.delete !== "function") {
      throw new SecretStoreError("Secret provider does not support deletion");
    }
    return this.provider.delete(name);
  }

  _requireName(name) {
    if (typeof name !== "string" || name.trim().length === 0) {
      throw new SecretStoreError("Secret name is required");
    }
  }
}
export class WindowsCredentialProviderError extends Error {
  constructor(message) {
    super(message);
    this.name = "WindowsCredentialProviderError";
  }
}

import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const POWERSHELL_CRED_SCRIPT = String.raw`
$action = $env:AIVO_CRED_ACTION
$target = $env:AIVO_CRED_TARGET
$value = $env:AIVO_CRED_VALUE

$source = @'
using System;
using System.Runtime.InteropServices;
using System.Text;

public static class AivoCredentials
{
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    public struct FILETIME { public uint Low; public uint High; }

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    public struct CREDENTIAL
    {
        public uint Flags;
        public uint Type;
        public IntPtr TargetName;
        public IntPtr Comment;
        public FILETIME LastWritten;
        public uint CredentialBlobSize;
        public IntPtr CredentialBlob;
        public uint Persist;
        public uint AttributeCount;
        public IntPtr Attributes;
        public IntPtr TargetAlias;
        public IntPtr UserName;
    }

    [DllImport("Advapi32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    public static extern bool CredRead(string targetName, uint type, uint flags, out IntPtr credentialPtr);

    [DllImport("Advapi32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    public static extern bool CredWrite([In] ref CREDENTIAL credential, uint flags);

    [DllImport("Advapi32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    public static extern bool CredDelete(string targetName, uint type, uint flags);

    [DllImport("Advapi32.dll", SetLastError = true)]
    public static extern void CredFree(IntPtr buffer);

    public static string Read(string target)
    {
        IntPtr ptr;
        if (!CredRead(target, 1, 0, out ptr)) return null;
        try
        {
            CREDENTIAL credential = (CREDENTIAL)Marshal.PtrToStructure(ptr, typeof(CREDENTIAL));
            if (credential.CredentialBlob == IntPtr.Zero || credential.CredentialBlobSize == 0) return "";
            byte[] bytes = new byte[credential.CredentialBlobSize];
            Marshal.Copy(credential.CredentialBlob, bytes, 0, (int)credential.CredentialBlobSize);
            return Encoding.UTF8.GetString(bytes);
        }
        finally { CredFree(ptr); }
    }

    public static bool Write(string target, string value)
    {
        byte[] bytes = Encoding.UTF8.GetBytes(value);
        IntPtr blob = Marshal.AllocHGlobal(bytes.Length);
        IntPtr targetPtr = Marshal.StringToHGlobalUni(target);
        IntPtr userPtr = Marshal.StringToHGlobalUni("AIVO");
        try
        {
            if (bytes.Length > 0) Marshal.Copy(bytes, 0, blob, bytes.Length);
            CREDENTIAL credential = new CREDENTIAL();
            credential.Type = 1;
            credential.TargetName = targetPtr;
            credential.UserName = userPtr;
            credential.CredentialBlob = blob;
            credential.CredentialBlobSize = (uint)bytes.Length;
            credential.Persist = 2;
            return CredWrite(ref credential, 0);
        }
        finally
        {
            Marshal.FreeHGlobal(blob);
            Marshal.FreeHGlobal(targetPtr);
            Marshal.FreeHGlobal(userPtr);
        }
    }

    public static bool Delete(string target)
    {
        return CredDelete(target, 1, 0);
    }
}
'@
Add-Type -TypeDefinition $source

switch ($action) {
  "read" {
    $found = [AivoCredentials]::Read($target)
    if ($null -eq $found) { @{ ok = $true; found = $false } | ConvertTo-Json -Compress }
    else { @{ ok = $true; found = $true; value = $found } | ConvertTo-Json -Compress }
  }
  "write" {
    $ok = [AivoCredentials]::Write($target, $value)
    @{ ok = $ok } | ConvertTo-Json -Compress
  }
  "delete" {
    $ok = [AivoCredentials]::Delete($target)
    @{ ok = $ok } | ConvertTo-Json -Compress
  }
  default { @{ ok = $false; error = "Unsupported action" } | ConvertTo-Json -Compress }
}
`;

export class WindowsCredentialProvider {
  constructor({
    executor = null,
    platform = process.platform,
  } = {}) {
    this.platform = platform;
    this.executor = executor || this._defaultExecutor.bind(this);
  }

  async get(name) {
    this._requireName(name);
    if (this.platform !== "win32") {
      throw new WindowsCredentialProviderError("Windows Credential Manager is only available on Windows");
    }
    const result = await this._run("read", name);
    return result.found ? result.value : null;
  }

  async set(name, value) {
    this._requireName(name);
    if (typeof value !== "string" || value.length === 0) {
      throw new WindowsCredentialProviderError("Secret value is required");
    }
    if (this.platform !== "win32") {
      throw new WindowsCredentialProviderError("Windows Credential Manager is only available on Windows");
    }
    const result = await this._run("write", name, value);
    if (!result.ok) throw new WindowsCredentialProviderError("Credential write failed");
  }

  async delete(name) {
    this._requireName(name);
    if (this.platform !== "win32") {
      throw new WindowsCredentialProviderError("Windows Credential Manager is only available on Windows");
    }
    const result = await this._run("delete", name);
    return result.ok === true;
  }

  async _run(action, name, value = null) {
    const env = {
      ...process.env,
      AIVO_CRED_ACTION: action,
      AIVO_CRED_TARGET: `AIVO:${name}`,
      AIVO_CRED_VALUE: value === null ? "" : value,
    };
    const output = await this.executor(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-EncodedCommand",
        Buffer.from(POWERSHELL_CRED_SCRIPT, "utf16le").toString("base64")],
      env,
    );
    try {
      const parsed = JSON.parse(output);
      if (!parsed.ok && parsed.error) {
        throw new WindowsCredentialProviderError(parsed.error);
      }
      return parsed;
    } catch (error) {
      if (error instanceof WindowsCredentialProviderError) throw error;
      throw new WindowsCredentialProviderError("Credential Manager returned invalid output");
    }
  }

  async _defaultExecutor(executable, args, env) {
    const { stdout } = await execFileAsync(executable, args, {
      windowsHide: true,
      env,
      maxBuffer: 1024 * 1024,
      timeout: 10000,
    });
    return stdout.trim();
  }

  _requireName(name) {
    if (typeof name !== "string" ||
        !/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(name)) {
      throw new WindowsCredentialProviderError("Invalid credential name");
    }
  }
}
