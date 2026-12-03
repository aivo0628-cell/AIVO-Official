import { randomBytes } from "node:crypto";
import { MicrophoneActivationController } from "../core/microphoneActivation.js";
import { CapabilityManager } from "../core/security/capabilityManager.js";
import { AuditLogger } from "../core/security/auditLogger.js";
import { PrivacyManager } from "../core/privacy/privacyManager.js";
import { SafeSettings } from "../core/config/safeSettings.js";
import { ApplicationShell } from "../platform/applicationShell.js";
import { EventBus, PluginRegistry } from "../core/plugins/pluginSystem.js";
import { IntelligenceRuntime } from "../core/intelligence/runtime.js";
import { ConversationMemory } from "../core/memory/conversationMemory.js";
import { ProfileManager } from "../core/profile/profileManager.js";
import { SessionManager } from "../core/auth/sessionManager.js";
import { EncryptedVault } from "../core/storage/encryptedVault.js";
import { KnowledgeIndex } from "../core/knowledge/knowledgeIndex.js";
import { RetrievalEngine } from "../core/search/retrievalEngine.js";
import { AgentRuntime } from "../core/agents/agentRuntime.js";
import { SandboxPolicy } from "../core/agents/sandboxPolicy.js";
import { TaskPlanner } from "../core/planning/taskPlanner.js";
import { ToolRegistry } from "../core/tools/toolRegistry.js";
import { AgentsRoom } from "../core/agents/agentsRoom.js";
import { WorkflowEngine } from "../core/workflows/workflowEngine.js";
import { Scheduler } from "../core/automation/scheduler.js";
import { AccessibilityChecks } from "../core/accessibility/accessibility.js";
import { Localization } from "../core/i18n/localization.js";
import { VideoProject } from "../core/video/videoProject.js";
import { Timeline } from "../core/video/timeline.js";
import { VideoGenerationService } from "../core/video/videoGeneration.js";
import { ExportSpec } from "../core/video/exportSpec.js";
import { PhotoProject } from "../core/photo/photoProject.js";
import { PhotoEditStack } from "../core/photo/photoEditStack.js";
import { ImageGenerationService } from "../core/photo/imageGeneration.js";
import { ImageExportSpec } from "../core/photo/imageExportSpec.js";
import { DeveloperWorkspace } from "../core/developer/developerWorkspace.js";
import { TerminalAutomation } from "../core/developer/terminalAutomation.js";
import { HttpRouter } from "../core/backend/httpRouter.js";
import { ApiSchema } from "../core/backend/apiSchema.js";
import { Observability } from "../core/observability/observability.js";
import { HealthRegistry } from "../core/health/healthRegistry.js";
import { CompatibilityMatrix } from "../core/platform/compatibilityMatrix.js";
import { ComplianceControls } from "../core/privacy/complianceControls.js";
import { PersistentStateStore } from "../core/storage/persistentStateStore.js";
import { HttpServer } from "../core/backend/httpServer.js";
import { ApiAuthMiddleware } from "../core/backend/apiAuthMiddleware.js";
import { SseHub } from "../core/backend/sseHub.js";
import { ApplicationState } from "../core/state/applicationState.js";
import { OtlpExporter } from "../core/observability/otlpExporter.js";
import { BackupManager } from "../core/storage/backupManager.js";
import { OpenApiDocument } from "../core/backend/openApiDocument.js";
import { RemoteBackupProvider } from "../core/storage/remoteBackupProvider.js";
import { EncryptedFileBackupProvider } from "../core/storage/encryptedFileBackupProvider.js";
import {
  EnvironmentSecretProvider,
  SecretStore,
} from "../core/security/secretStore.js";
import { WindowsCredentialProvider } from "../core/security/windowsCredentialProvider.js";
import { MacosKeychainProvider } from "../core/security/macosKeychainProvider.js";
import { LinuxSecretServiceProvider } from "../core/security/linuxSecretServiceProvider.js";


export function createAivoBaseline({
  passphrase,
  persistentFilePath = null,
} = {}) {
  if (passphrase == null && persistentFilePath !== null) {
    throw new Error(
      "File-backed persistence requires an explicit vault passphrase",
    );
  }
  const vaultPassphrase =
    passphrase ?? randomBytes(32).toString("base64url");
  const audit = new AuditLogger();
  const knowledge = new KnowledgeIndex();
  const capabilities = new CapabilityManager({ audit });
  const agents = new AgentRuntime({ capabilityManager: capabilities });
  const sessions = new SessionManager();
  const memory = new ConversationMemory();
  const profiles = new ProfileManager();
  const persistentState = new PersistentStateStore({
    passphrase: vaultPassphrase,
    filePath: persistentFilePath,
  });
  const applicationState = new ApplicationState({
    profileManager: profiles,
    memory,
    stateStore: persistentState,
  });
  const backups = new BackupManager({ stateStore: persistentState });
  const secretProvider =
    process.platform === "win32"
      ? new WindowsCredentialProvider()
      : process.platform === "darwin"
        ? new MacosKeychainProvider()
        : process.platform === "linux"
          ? new LinuxSecretServiceProvider()
          : new EnvironmentSecretProvider();
  return {
    name: "AIVO",
    version: "0.1.0",
    microphone: new MicrophoneActivationController(),
    audit,
    capabilities,
    privacy: new PrivacyManager(),
    settings: new SafeSettings(),
    shell: new ApplicationShell({ platform: { name: "core" } }),
    events: new EventBus(),
    plugins: new PluginRegistry(),
    intelligence: new IntelligenceRuntime(),
    memory,
    profiles,
    sessions,
    vault: new EncryptedVault({ passphrase: vaultPassphrase }),
    knowledge,
    retrieval: new RetrievalEngine({ index: knowledge }),
    agents,
    sandbox: new SandboxPolicy(),
    planner: new TaskPlanner(),
    tools: new ToolRegistry({ capabilityManager: capabilities }),
    agentsRoom: new AgentsRoom({ runtime: agents }),
    workflows: new WorkflowEngine(),
    scheduler: new Scheduler(),
    accessibility: new AccessibilityChecks(),
    localization: new Localization(),
    VideoProject,
    Timeline,
    videoGeneration: new VideoGenerationService(),
    ExportSpec,
    PhotoProject,
    PhotoEditStack,
    imageGeneration: new ImageGenerationService(),
    ImageExportSpec,
    DeveloperWorkspace,
    terminal: new TerminalAutomation({ allowedExecutables: [process.execPath] }),
    httpRouter: new HttpRouter(),
    ApiSchema,
    observability: new Observability(),
    health: new HealthRegistry(),
    compatibility: new CompatibilityMatrix(),
    compliance: new ComplianceControls(),
    persistentState,
    applicationState,
    backups,
    EncryptedFileBackupProvider,
    secrets: new SecretStore({
      provider: secretProvider,
      providerId:
        process.platform === "win32"
          ? "windows-credential-manager"
          : process.platform === "darwin"
            ? "macos-keychain"
            : process.platform === "linux"
              ? "linux-secret-service"
              : "environment",
    }),
    HttpServer,
    apiAuth: new ApiAuthMiddleware({ sessionManager: sessions }),
    sse: new SseHub(),
    OtlpExporter,
    OpenApiDocument,
    RemoteBackupProvider,
  };
}
