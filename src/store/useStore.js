import { fetchEmailUsers, fetchMailFolders, saveEmailConfiguration, getAllEmails, convertEmailToConfig, deleteEmailConfiguration, fetchClientsList, fetchClientsFolder } from '@/services/api.services';
import { create } from 'zustand';
import { searchTemplatesApi } from "@/services/api.services";

export const useStore = create((set, get) => ({
  // Existing state
  user: null,
  configs: null,
  emails: null,
  emailUsers: null,
  mailFolders: null,
  selectedEmailUser: null,
  selectedClient: null,
  emailConfigs: null,
  clientsList: null,

  // Wizard state
  isWizardOpen: false,
  wizardMode: 'add',
  selectedConfig: undefined,
  currentStep: 1,
  wizardErrors: {},
  wizardRules: [],
  isRuleEditorOpen: false,
  editingRule: null,
  ruleErrors: [],
  isTemplateMappingOpen: false,
  mappingRule: null,
  showFolderTree: false,
  templateMapping: {
    template: '',
    clientName: '',
    from: '',
    to: '',
    cc: '',
    bcc: '',
    subject: '',
  },
  wizardFormData: {
    profileName: '',
    userName: '',
    mailFolder: '',
    mailAction: 'mark_read',
    saveConversation: false,
    saveAttachmentSeparate: false,
  },

  // Existing setters
  setUser: (data) => set({ user: data }),
  setClientsList: (data) => set({ clientsList: data }),
  setSelectedClient: (client) => set({ selectedClient: client }),
  setConfigs: (configs) => set({ configs }),
  setEmails: (emails) => set({ emails }),
  setEmailUsers: (emailUsers) => set({ emailUsers }),
  setMailFolders: (mailFolders) => set({ mailFolders }),
  setSelectedEmailUser: (emailUser) => set({ selectedEmailUser: emailUser }),
  setEmailConfigs: (emailConfigs) => set({ emailConfigs }),
  setIsWizardOpen: (isOpen) => set({ isWizardOpen: isOpen }),
  setWizardMode: (mode) => set({ wizardMode: mode }),
  setSelectedConfig: (config) => set({ selectedConfig: config }),
  setCurrentStep: (step) =>
    set((state) => ({
      currentStep: step,
      wizardFormData:
        step === 2
          ? {
            ...state.wizardFormData,
            profileName: '',
            userName: '',
            mailFolder: '',
          }
          : state.wizardFormData,
    })),
  setWizardErrors: (errors) => set({ wizardErrors: errors }),
  setWizardRules: (rules) => set({ wizardRules: rules }),
  setIsRuleEditorOpen: (isOpen) => set({ isRuleEditorOpen: isOpen }),
  setEditingRule: (rule) => set({ editingRule: rule }),
  setRuleErrors: (errors) => set({ ruleErrors: errors }),
  setIsTemplateMappingOpen: (isOpen) => set({ isTemplateMappingOpen: isOpen }),
  setMappingRule: (rule) => set({ mappingRule: rule }),
  setShowFolderTree: (show) => set({ showFolderTree: show }),
  setTemplateMapping: (mapping) => set({ templateMapping: mapping }),
  setWizardFormData: (data) => set({ wizardFormData: data }),
  updateWizardFormField: (field, value) => set((state) => ({
    wizardFormData: { ...state.wizardFormData, [field]: value }
  })),

  // Wizard actions
  openWizard: (mode, config) => {
    if (mode === 'edit' && config) {
      set({
        isWizardOpen: true,
        wizardMode: 'edit',
        selectedConfig: config,
        currentStep: 1,
        wizardRules: config.rules || [],
        wizardFormData: {
          profileName: config.profileName,
          userName: config.userName,
          mailFolder: config.mailFolder,
          mailAction: config.mailAction || 'mark_read',
          saveConversation: config.saveConversation || false,
          saveAttachmentSeparate: config.saveAttachmentSeparate || false,
        },
        wizardErrors: {},
      });
    } else {
      set({
        isWizardOpen: true,
        wizardMode: 'add',
        selectedConfig: undefined,
        currentStep: 1,
        wizardRules: [],
        wizardFormData: {
          profileName: '',
          userName: '',
          mailFolder: '',
          mailAction: 'mark_read',
          saveConversation: false,
          saveAttachmentSeparate: false,
        },
        wizardErrors: {},
      });
    }
  },

  closeWizard: () => {
    set({
      isWizardOpen: false,
      currentStep: 1,
      wizardRules: [],
      wizardErrors: {},
      ruleErrors: [],
      isRuleEditorOpen: false,
      editingRule: null,
      isTemplateMappingOpen: false,
      mappingRule: null,
      showFolderTree: false,
      selectedEmailUser: null,
      emailUsers: null,
      mailFolders: null,
      templateMapping: {
        template: '',
        clientName: '',
        from: '',
        to: '',
        cc: '',
        bcc: '',
        subject: '',
      },
    });
  },

  saveWizardConfig: async () => {
    const { wizardMode, selectedConfig, wizardFormData, wizardRules, setEmailConfigs } = get();

    // Console log the wizard data before API call
    console.log('=== Wizard Data Before API Call ===');
    console.log('Mode:', wizardMode);
    console.log('Form Data:', wizardFormData);
    console.log('Rules:', wizardRules);
    console.log('==================================');

    try {
      // Call API to save configuration
      const result = await saveEmailConfiguration(
        wizardFormData,
        wizardRules,
        wizardMode,
        selectedConfig
      );

      if (result.success) {
        console.log('✅ Email configuration saved successfully');

        // Fetch latest email configurations from API
        console.log('🔄 Fetching latest email configurations...');
        const emails = await getAllEmails();

        if (emails && emails.length > 0) {
          // Convert API format to UI format
          const convertedConfigs = emails.map(email => convertEmailToConfig(email));
          setEmailConfigs(convertedConfigs);
          console.log('✅ Email configurations refreshed from API');
        }

        return { success: true, message: result.message };
      } else {
        console.error('❌ Failed to save email configuration:', result.message);
        return { success: false, message: result.message };
      }
    } catch (error) {
      console.error('❌ Error saving email configuration:', error);
      return { success: false, message: 'An unexpected error occurred' };
    }
  },

  updateWizardConfig: async () => {
    const { wizardMode, selectedConfig, wizardFormData, wizardRules, setEmailConfigs } = get();

    // Console log the wizard data before API call
    console.log('=== Wizard Data Before API Call ===');
    console.log('Mode:', wizardMode);
    console.log('Form Data:', wizardFormData);
    console.log('Rules:', wizardRules);
    console.log('==================================');

    try {
      // Call API to save configuration
      const result = await saveEmailConfiguration(
        wizardFormData,
        wizardRules,
        wizardMode,
        selectedConfig
      );

      if (result.success) {
        console.log('✅ Email configuration Updated successfully');

        // Fetch latest email configurations from API
        console.log('🔄 Fetching latest email configurations...');
        const emails = await getAllEmails();

        if (emails && emails.length > 0) {
          // Convert API format to UI format
          const convertedConfigs = emails.map(email => convertEmailToConfig(email));
          setEmailConfigs(convertedConfigs);
          console.log('✅ Email configurations refreshed from API');
        }

        return { success: true, message: result.message };
      } else {
        console.error('❌ Failed to save email configuration:', result.message);
        return { success: false, message: result.message };
      }
    } catch (error) {
      console.error('❌ Error saving email configuration:', error);
      return { success: false, message: 'An unexpected error occurred' };
    }
  },

  deleteConfig: async (id) => {
    const { setEmailConfigs } = get();

    try {
      const response = await deleteEmailConfiguration(id);
      console.log(response);

      //need to add this with condition
      const emails = await getAllEmails();

      if (emails && emails.length > 0) {
        // Convert API format to UI format
        const convertedConfigs = emails.map(email => convertEmailToConfig(email));
        setEmailConfigs(convertedConfigs);
        console.log('✅ Email configurations refreshed from API');
      }
    } catch (error) {
      console.log(error);
    }
  },

  // Load all email configurations from API
  loadEmailConfigs: async () => {
    const { setEmailConfigs } = get();

    try {
      console.log('📥 Loading email configurations from API...');
      const emails = await getAllEmails();

      if (emails && emails.length > 0) {
        const convertedConfigs = emails.map(email => convertEmailToConfig(email));
        setEmailConfigs(convertedConfigs);
        console.log('✅ Loaded', convertedConfigs.length, 'email configurations');
        return convertedConfigs;
      } else {
        setEmailConfigs([]);
        console.log('ℹ️ No email configurations found');
        return [];
      }
    } catch (error) {
      console.error('❌ Failed to load email configurations:', error);
      return [];
    }
  },

  // Existing async actions

  // search inside dropdown
templates: [],

searchTemplates: (query = "") => {
  const { user } = get();

  // 1. Get all templates already loaded from backend
  const allTemplates = user?.AllData?.Templates || [];

  // 2. Filter based on search text
  const filtered = allTemplates.filter((tpl) =>
    tpl.Name?.toLowerCase().includes(query.toLowerCase())
  );

  // 3. Normalize data for UI
  set({
    templates: filtered.map((tpl) => ({
      name: tpl.Name,
    })),
  });
},
  

  searchEmailUsers: async (value) => {
    const { setEmailUsers } = get();

    if (value?.trim() === "" || !value) {
      setEmailUsers([]);
      return [];
    }

    const users = await fetchEmailUsers(value);
    setEmailUsers(users);
    return users;
  },

  searchMailFolders: async () => {
    const { selectedEmailUser, setMailFolders } = get();

    if (!selectedEmailUser) {
      setMailFolders([]);
      return [];
    }

    const folders = await fetchMailFolders(selectedEmailUser);
    setMailFolders(folders);
    return folders;
  },

  getClientsList: async () => {
    const { setClientsList } = get();

    try {
      const response = await fetchClientsList();
      setClientsList(response?.results);
    } catch (error) {
      console.log(error);
    }
  },

  getClientsFolder: async (client) => {
    const { setClientsFolder, selectedClient } = get();

    try {
      const folders = await fetchClientsFolder(client?.id);
      console.log(folders, selectedClient, 'folders')
      setClientsFolder(folders);
    } catch (error) {
      console.log(error);
    }

  }
}));