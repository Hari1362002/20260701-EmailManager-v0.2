'use client';

import { useEffect, useState,useRef } from 'react';
import { X, ChevronLeft, ChevronRight, Check, Mail, FileText, Settings, Plus, Trash2, Pencil, FileCode, CheckIcon } from 'lucide-react';
import ComboBox from './ComboBox';
import { MoreHorizontal } from "lucide-react";
import TaggedInput from './TaggedInput';
import FolderTree from './FolderTree';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { useStore } from '@/store/useStore';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { Checkbox } from './ui/checkbox';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';

const tabs = [
  { id: 1, name: 'Email Setup', icon: Mail },
  { id: 2, name: 'Rules', icon: FileText },
  { id: 3, name: 'Mail Settings', icon: Settings },
  { id: 4, name: 'Summary', icon: Check },
];

export default function ConfigWizard() {
  const {
    isWizardOpen,
    wizardMode,
    currentStep,
    wizardErrors,
    wizardRules,
    isRuleEditorOpen,
    editingRule,
    ruleErrors,
    isTemplateMappingOpen,
    mappingRule,
    showFolderTree,
    templateMapping,
    templates,          
    searchTemplates, 
    wizardFormData,
    emailUsers,
    mailFolders,
    selectedEmailUser,
    setCurrentStep,
    setWizardErrors,
    setWizardRules,
    setIsRuleEditorOpen,
    setEditingRule,
    setRuleErrors,
    setIsTemplateMappingOpen,
    setMappingRule,
    setShowFolderTree,
    setTemplateMapping,
    updateWizardFormField,
    searchEmailUsers,
    searchMailFolders,
    setSelectedEmailUser,
    setMailFolders,
    closeWizard,
    saveWizardConfig,
    updateWizardConfig,
    clientsList,
    getClientsList,
    setSelectedClient,
    getClientsFolder,
    user
  } = useStore();

  // Success dialog state
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Trigger mail folders search when selectedEmailUser changes
  useEffect(() => {
    if (selectedEmailUser) {
      searchMailFolders();
    }
  }, [selectedEmailUser, searchMailFolders]);

  // Mock data for templates and clients
  const templateOptions = ['Template 1', 'Template 2', 'Template 3', 'Custom Template'];
  const clientOptions = ['Client A', 'Client B', 'Client C', 'Client D', 'Client E'];

  // Configuration dropdown values
  const fromOptions = ['sender@company.com', 'noreply@company.com', 'support@company.com'];
  const toOptions = ['recipient1@example.com', 'recipient2@example.com', 'team@example.com'];
  const ccOptions = ['manager@company.com', 'admin@company.com', 'supervisor@company.com'];
  const bccOptions = ['archive@company.com', 'compliance@company.com', 'audit@company.com'];
  const subjectOptions = ['Document Upload', 'New Submission', 'Client Document', 'Important Document'];
  const [menuOpen, setMenuOpen] = useState(false);
  const debounceRef = useRef(null);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [templateSearch, setTemplateSearch] = useState("");
  const [clientOpen, setClientOpen] = useState(false);
  const [clientSearch, setClientSearch] = useState("");



  // Mock folder structure data
  const mockFolderData = [
    {
      url: null,
      canUpload: false,
      folderName: "FO Restricted",
      templates: [],
      documentTitle: null,
      childFolder: [
        {
          url: "&Filter%5D%5Btemplate_fields.Document_sp_Type_str%5D%5B0%5D=R03. Risk and Compliance",
          canUpload: false,
          folderName: "R03. Risk and Compliance",
          templates: [],
          documentTitle: null,
          childFolder: [
            {
              url: "&Filter%5D%5Btemplate_fields.Document_sp_Type_str%5D%5B0%5D=R03. Risk and Compliance&Filter%5D%5Btemplate_fields.Document_sp_Sub_sp_Type_str%5D%5B0%5D=D22. Driving License",
              canUpload: true,
              folderName: "D22. Driving License",
              templates: [],
              documentTitle: null,
              childFolder: [],
              path: "\\01 Client Documents\\C\\Cholan Industries\\FO Restricted\\R03. Risk and Compliance\\D22. Driving License",
              canCreateFolder: "Y"
            },
          ],
          path: "\\01 Client Documents\\C\\Cholan Industries\\FO Restricted\\R03. Risk and Compliance",
          canCreateFolder: "N"
        },
      ],
      path: "\\01 Client Documents\\C\\Cholan Industries\\FO Restricted",
      canCreateFolder: "N"
    },
  ];

  const totalSteps = 4;

  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateStep1 = () => {
    const newErrors = {};

    if (!wizardFormData.profileName.trim()) {
      newErrors.profileName = true;
    }
    if (!wizardFormData.userName.trim()) {
      newErrors.userName = true;
    } else if (!isValidEmail(wizardFormData.userName)) {
      newErrors.userName = true;
    }
    if (!wizardFormData.mailFolder.trim()) {
      newErrors.mailFolder = true;
    }

    setWizardErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    return wizardRules.length > 0;
  };

  const checkIfEditing = () => {
    return isRuleEditorOpen || isTemplateMappingOpen;
  };

  const handleNext = () => {
    if (checkIfEditing()) return;

    if (currentStep === 1 && !validateStep1()) return;
    if (currentStep === 2 && !validateStep2()) return;

    if (currentStep < totalSteps) {
      setWizardErrors({});
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (checkIfEditing()) return;
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleTabClick = (stepNumber) => {
    if (checkIfEditing()) return;

    if (stepNumber > 1 && currentStep === 1 && !validateStep1()) return;
    if (stepNumber > 2 && currentStep === 2 && !validateStep2()) return;

    if (stepNumber === 2) {
      getClientsList();
    }

    setWizardErrors({});
    setCurrentStep(stepNumber);
  };

  const handleSubmit = async () => {
    if (currentStep === 2 && !validateStep2()) return;
    
    setIsSaving(true);
    setSaveError(null);
    
    const result = wizardMode === 'add' ? await saveWizardConfig() : await updateWizardConfig();
   
    
    setIsSaving(false);
    
    if (result.success) {
      setShowSuccessDialog(true);
    } else {
      setSaveError(result.message || 'Failed to save configuration');
    }
  };

  const handleAddRule = () => {
    const newRule = {
      id: Date.now().toString(),
      name: '',
      allEmail: false,
      fromEmail: false,
      fromEmailList: [],
      toEmail: false,
      toEmailList: [],
      ccEmail: false,
      ccEmailList: [],
      subject: false,
      subjectText: '',
    };
    setEditingRule(newRule);
    setIsRuleEditorOpen(true);
  };

  const handleEditRule = (rule) => {
    // Deep copy the rule to ensure all nested properties are copied
    setEditingRule({
      id: rule.id,
      name: rule.name || '',
      allEmail: rule.allEmail || false,
      fromEmail: rule.fromEmail || false,
      fromEmailList: [...(rule.fromEmailList || [])],
      toEmail: rule.toEmail || false,
      toEmailList: [...(rule.toEmailList || [])],
      ccEmail: rule.ccEmail || false,
      ccEmailList: [...(rule.ccEmailList || [])],
      subject: rule.subject || false,
      subjectText: rule.subjectText || '',
      templateMapping: rule.templateMapping ? { ...rule.templateMapping } : undefined,
    });
    setIsRuleEditorOpen(true);
  };

  const handleTemplateMapping = (rule) => {
    setMappingRule(rule);
    setTemplateMapping(rule.templateMapping || {
      template: '',
      clientName: '',
      from: '',
      to: '',
      cc: '',
      bcc: '',
      subject: '',
      selectedFolder: null,
    });
    setShowFolderTree(false);
    setIsTemplateMappingOpen(true);
  };

  const handleSaveTemplateMapping = () => {
    if (!templateMapping.template || !templateMapping.clientName || !templateMapping.selectedFolder) {
      return;
    }

    if (mappingRule) {
      const updatedRules = wizardRules.map(r =>
        r.id === mappingRule.id
          ? { ...r, templateMapping: { ...templateMapping } }
          : r
      );
      setWizardRules(updatedRules);
      setIsTemplateMappingOpen(false);
      setMappingRule(null);
      setTemplateMapping({
        template: '',
        clientName: '',
        from: '',
        to: '',
        cc: '',
        bcc: '',
        subject: '',
        selectedFolder: null,
      });
    }
  };

  const handleCancelTemplateMapping = () => {
    setIsTemplateMappingOpen(false);
    setMappingRule(null);
    setShowFolderTree(false);
    setTemplateMapping({
      template: '',
      clientName: '',
      from: '',
      to: '',
      cc: '',
      bcc: '',
      subject: '',
      selectedFolder: null,
    });
  };

  const handleFolderSelect = (folder) => {
    setTemplateMapping({ ...templateMapping, selectedFolder: folder });
    setShowFolderTree(false);
  };

  const handleDeleteRule = (id) => {
    setWizardRules(wizardRules.filter(r => r.id !== id));
  };

  const validateRule = () => {
    const errors = [];

    if (!editingRule) return errors;

    if (!editingRule.name.trim()) {
      errors.push('Rule name cannot be empty');
    } else {
      const duplicateRule = wizardRules.find(
        r => r.name.toLowerCase() === editingRule.name.toLowerCase() && r.id !== editingRule.id
      );
      if (duplicateRule) {
        errors.push('Rule name already exists');
      }
    }

    const hasAnyFilter = editingRule.allEmail || editingRule.fromEmail ||
      editingRule.toEmail || editingRule.ccEmail || editingRule.subject;
    if (!hasAnyFilter) {
      errors.push('At least one filter must be selected');
    }

    if (editingRule.fromEmail && editingRule.fromEmailList.length === 0) {
      errors.push('From Email: At least one email address is required');
    }

    if (editingRule.toEmail && editingRule.toEmailList.length === 0) {
      errors.push('To Email: At least one email address is required');
    }

    if (editingRule.ccEmail && editingRule.ccEmailList.length === 0) {
      errors.push('CC Email: At least one email address is required');
    }

    if (editingRule.subject && editingRule.subjectText.trim().length < 2) {
      errors.push('Subject: At least 2 characters are required');
    }

    return errors;
  };

  const handleSaveRule = () => {
    const validationErrors = validateRule();

    if (validationErrors.length > 0) {
      setRuleErrors(validationErrors);
      return;
    }

    if (editingRule) {
      const existingIndex = wizardRules.findIndex(r => r.id === editingRule.id);
      if (existingIndex >= 0) {
        setWizardRules(wizardRules.map(r => r.id === editingRule.id ? editingRule : r));
      } else {
        setWizardRules([...wizardRules, editingRule]);
      }
      setIsRuleEditorOpen(false);
      setEditingRule(null);
      setRuleErrors([]);
    }
  };

  const handleCancelRule = () => {
    setIsRuleEditorOpen(false);
    setEditingRule(null);
    setRuleErrors([]);
  };

  const updateEditingRule = (field, value) => {
    if (editingRule) {
      setEditingRule({ ...editingRule, [field]: value });
    }
  };

  const handleCloseSuccessDialog = () => {
    setShowSuccessDialog(false);
    closeWizard();
  };

  if (!isWizardOpen) return null;

  return (
    <>
      <div className="bg-background w-full rounded-xl shadow-lg max-w-lg h-full border-l border-gray-200 overflow-y-auto overflow-x-hidden flex flex-col justify-between transition-transform duration-300">
        {/* Header */}
        <div className="flex items-center justify-between px-5 h-14 border-b shrink-0">
          <h2 className="text-md font-semibold">
            {wizardMode === 'add' ? 'New Email Rule' : 'Edit Email Rule'}
          </h2>
          <button
            onClick={closeWizard}
            className="p-2 hover:bg-muted rounded-lg transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Controls */}
        <div className="flex items-center justify-between px-5 py-2 border-b shrink-0">
          <Button
            onClick={handlePrevious}
            disabled={currentStep === 1}
            variant="outline"
            size="sm"
            className="gap-1.5"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          <div className="text-sm text-muted-foreground font-medium">
            Step {currentStep} of {totalSteps}
          </div>

          {currentStep < totalSteps ? (
            <Button onClick={handleNext} size="sm" className="gap-1.5">
              <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              size="sm"
              disabled={isSaving}
              className={`gap-1.5 ${wizardMode === 'add' ? 'bg-green-500 hover:bg-green-600' : 'bg-blue-500 hover:bg-blue-600'}`}
            >
              <CheckIcon className="w-4 h-4" />
              {isSaving ? 'Saving...' : wizardMode === 'add' ? 'Save' : 'Update'}
            </Button>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="border-b shrink-0">
          <div className="flex">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = currentStep === tab.id;
              const isCompleted = currentStep > tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabClick(tab.id)}
                  className={`cursor-pointer flex-1 flex items-center justify-center gap-2 px-3 py-3 text-xs font-medium border-b-2 transition-all ${isActive
                    ? 'border-primary text-primary bg-background'
                    : isCompleted
                      ? 'border-green-500 text-green-600 hover:bg-gray-100'
                      : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-gray-100'
                    }`}
                >
                  {isCompleted ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Icon className="w-3.5 h-3.5" />
                  )}
                  <span className="leading-tight whitespace-nowrap">{tab.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Step 1: Email Setup */}
          {currentStep === 1 && (
            <div className="p-6 space-y-6">
              <h3 className="text-lg font-medium">Email Setup</h3>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Profile Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={wizardFormData.profileName}
                  onChange={(e) => {
                    updateWizardFormField('profileName', e.target.value);
                    if (wizardErrors.profileName) {
                      setWizardErrors({ ...wizardErrors, profileName: false });
                    }
                  }}
                  className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 ${wizardErrors.profileName
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-blue-500'
                    }`}
                  placeholder="Enter profile name"
                  autoComplete="off"
                />
                {wizardErrors.profileName && (
                  <p className="text-red-500 text-sm mt-1">Profile Name is required</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className={wizardErrors.userName ? 'ring-2 ring-red-500 rounded-md' : ''}>
                  <ComboBox
                    value={wizardFormData.userName}
                    onChange={(value) => {
                      updateWizardFormField('userName', value);
                      searchEmailUsers(value);
                      if (wizardErrors.userName) {
                        setWizardErrors({ ...wizardErrors, userName: false });
                      }
                    }}
                    onOptionSelect={(value) => {
                      setSelectedEmailUser(value);
                    }}
                    onClear={() => {
                      setSelectedEmailUser(null);
                      setMailFolders([]);
                    }}
                    options={
                      emailUsers
                        ? Array.isArray(emailUsers) && typeof emailUsers[0] === 'string'
                          ? emailUsers
                          : emailUsers.map((user) => user.mail || user)
                        : []
                    }
                    placeholder="Select or type email address"
                  />
                </div>
                {wizardErrors.userName && (
                  <p className="text-red-500 text-sm mt-1">
                    {!wizardFormData.userName.trim() ? 'Email Address is required' : 'Please enter a valid email address'}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Mail Folder <span className="text-red-500">*</span>
                </label>
                <div className={wizardErrors.mailFolder ? 'ring-2 ring-red-500 rounded-md' : ''}>
                  <ComboBox
                    value={wizardFormData.mailFolder}
                    onChange={(value) => {
                      updateWizardFormField('mailFolder', value);
                      if (wizardFormData.userName) {
                        searchMailFolders();
                      }
                      if (wizardErrors.mailFolder) {
                        setWizardErrors({ ...wizardErrors, mailFolder: false });
                      }
                    }}
                    options={
                      mailFolders
                        ? Array.isArray(mailFolders) && typeof mailFolders[0] === 'string'
                          ? mailFolders
                          : mailFolders.map((folder) => folder.displayName || folder)
                        : []
                    }
                    placeholder="Select or type folder name"
                  />
                </div>
                {wizardErrors.mailFolder && (
                  <p className="text-red-500 text-sm mt-1">Mail Folder is required</p>
                )}
              </div>
            </div>
          )}

            {/* 1.Template Mapping */}
            
            {currentStep === 2 && isTemplateMappingOpen && mappingRule && (
              <div className="p-6 space-y-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium">Template Mapping</h3>
                  {/* <span className="text-sm text-muted-foreground">for {mappingRule.name}</span> */}
                </div>

                <div className="space-y-4">
                 <div>
  <Label className="mb-2 inline-block">
    Template <span className="text-red-500">*</span>
  </Label>

  <div className="flex gap-2">
    {/* Display-only Input */}
    <Input
      placeholder="Select template"
      value={templateMapping.template || ""}
      readOnly
    />

    {/* Button-triggered Dropdown */}
    <DropdownMenu open={templateOpen} onOpenChange={setTemplateOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        className="w-80 p-0"
        align="end"
      >
        {/* Search bar INSIDE dropdown */}
        <div className="p-2 border-b">
          <Input
            placeholder="Search templates..."
            value={templateSearch}
            onChange={(e) => {
              const value = e.target.value;
              setTemplateSearch(value);
              searchTemplates(value); // backend API
            }}
          />
        </div>

        {/* Template list */}
        <div className="max-h-56 overflow-y-auto">
          {!templates || templates.length === 0 ? (
            <div className="p-3 text-sm text-muted-foreground text-center">
              No templates found
            </div>
          ) : (
            templates.map((tpl) => {
              const name = tpl.name ?? tpl.Name ?? tpl.text;
              return (
                <DropdownMenuItem
                  key={name}
                  onClick={() => {
                    setTemplateMapping({
                      ...templateMapping,
                      template: name,
                    });
                    setTemplateOpen(false);
                    setTemplateSearch("");
                  }}
                >
                  {name}
                </DropdownMenuItem>
              );
            })
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
</div>

 {/* 2. Client Name Field (Searchable Dropdown) */}
<div>
  <Label className="mb-2 inline-block">
    Client Name <span className="text-red-500">*</span>
  </Label>

  <div className="flex gap-2">
    {/* Display-only input */}
    <Input
      placeholder="Select client"
      value={templateMapping.clientName || ""}
      readOnly
    />

    {/* Button-triggered dropdown */}
    <DropdownMenu open={clientOpen} onOpenChange={setClientOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" className="shrink-0">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-80 p-0"
      >
        {/* 🔍 Search inside dropdown */}
        <div className="p-2 border-b">
          <Input
            placeholder="Search clients..."
            value={clientSearch}
            onChange={(e) => setClientSearch(e.target.value)}
          />
        </div>

        {/* Client list */}
        <div className="max-h-56 overflow-y-auto">
          {!clientsList || clientsList.length === 0 ? (
            <div className="p-3 text-sm text-muted-foreground text-center">
              No clients found
            </div>
          ) : (
            clientsList
              .filter((client) =>
                client?.text
                  ?.toLowerCase()
                  .includes(clientSearch.toLowerCase())
              )
              .map((client) => (
                <DropdownMenuItem
                  key={client?.id || client?.text}
                  onClick={() => {
                    setTemplateMapping({
                      ...templateMapping,
                      clientName: client.text,
                    });
                    getClientsFolder(client);
                    setClientOpen(false);
                    setClientSearch("");
                  }}
                >
                  {client.text}
                </DropdownMenuItem>
              ))
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
</div>


                {/* 3. Folder Path Section */}
                <div>
                  <Label htmlFor="folder" className="mb-2 inline-block">
                    Folder Path <span className="text-red-500">*</span>
                  </Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <TooltipProvider delayDuration={300}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="w-full">
                              <Input
                                id="folder"
                                readOnly
                                value={templateMapping.selectedFolder?.path || ''}
                                className="bg-white cursor-help pr-8 truncate"
                                placeholder="No folder selected"
                              />
                            </div>
                          </TooltipTrigger>
                          {templateMapping.selectedFolder?.path && (
                            <TooltipContent side="top" className="max-w-75 break-all">
                              <p>{templateMapping.selectedFolder.path}</p>
                            </TooltipContent>
                          )}  
                        </Tooltip>
                      </TooltipProvider>

                      {templateMapping.selectedFolder && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setTemplateMapping({ ...templateMapping, selectedFolder: null })}
                          className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-transparent"
                        >
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                    <Button
                      onClick={() => setShowFolderTree(!showFolderTree)}
                      variant="outline"
                      className="shrink-0 text-muted-foreground hover:text-foreground"
                    >
                      {showFolderTree ? 'Hide' : 'Select'} Folder
                    </Button>
                  </div>
                </div>

                {showFolderTree && (
                  <FolderTree
                    data={mockFolderData}
                    onFolderSelect={handleFolderSelect}
                  />
                )}

                {/* 4. Email Configuration Section */}
                <div className="pt-4 mt-10 space-y-4 border-t">
                  <h4 className="text-sm font-medium text-muted-foreground">Email Configuration (Optional)</h4>
                  <div className="grid grid-cols-1 gap-4">
                    {[
                      { id: "from", label: "From", options: fromOptions },
                      { id: "to", label: "To", options: toOptions },
                      { id: "cc", label: "CC", options: ccOptions },
                      { id: "bcc", label: "BCC", options: bccOptions },
                      { id: "subject", label: "Subject", options: subjectOptions },
                    ].map((field) => (
                      <div key={field.id}>
                        <Label htmlFor={field.id} className="mb-2 inline-block">{field.label}</Label>
                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <Input
                              id={field.id}
                              placeholder={`Enter ${field.label}`}
                              value={templateMapping[field.id] || ""}
                              onChange={(e) => setTemplateMapping({ ...templateMapping, [field.id]: e.target.value })}
                              className="pr-8"
                            />
                            {templateMapping[field.id] && (
                              <Button
                                variant='ghost'
                                size='icon'
                                onClick={() => setTemplateMapping({ ...templateMapping, [field.id]: "" })}
                                 className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-transparent"
                              >
                                <X className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="outline" size="icon" className="shrink-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="min-w-70 max-h-64 overflow-y-auto">
                              {!field.options?.length ? (
                                <div className="p-4 text-xs text-center text-muted-foreground">No suggestions</div>
                              ) : (
                                <TooltipProvider delayDuration={300}>
                                  {field.options.map((option) => (
                                    <DropdownMenuItem
                                      key={option}
                                      onClick={() => setTemplateMapping({ ...templateMapping, [field.id]: option })}
                                      className="p-0"
                                    >
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <div className="w-full px-2 py-1.5 text-sm truncate cursor-default">
                                            {option}
                                          </div>
                                        </TooltipTrigger>
                                        <TooltipContent side="left">
                                          <p>{option}</p>
                                        </TooltipContent>
                                      </Tooltip>
                                    </DropdownMenuItem>
                                  ))}
                                </TooltipProvider>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button onClick={handleCancelTemplateMapping} variant="outline">Cancel</Button>
                <Button
                  onClick={handleSaveTemplateMapping}
                  disabled={!templateMapping.template || !templateMapping.clientName || !templateMapping.selectedFolder}
                >
                  Save Mapping
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Rules */}
          {currentStep === 2 && !isRuleEditorOpen && !isTemplateMappingOpen && (
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Email Processing Rules</h3>
                <Button onClick={handleAddRule} className="gap-2">
                  <Plus className="w-4 h-4" />
                  Add Rule
                </Button>
              </div>

              <div className="border rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Rule Name</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Filters</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Template</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase w-32">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {wizardRules.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-sm text-gray-500">
                          No rules added yet. Click &quot;Add Rule&quot; to create one.
                        </td>
                      </tr>
                    ) : (
                      wizardRules.map((rule) => (
                        <tr key={rule.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm">{rule.name || 'Unnamed Rule'}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {rule.allEmail && 'All Emails'}
                            {rule.fromEmail && ` From: ${rule.fromEmailList.length}`}
                            {rule.toEmail && ` To: ${rule.toEmailList.length}`}
                            {rule.subject && ` Subject: "${rule.subjectText}"`}
                          </td>
                          <td className="px-4 py-3 text-sm">{rule.templateMapping?.template || '-'}</td>
                          <td className="px-4 py-3">
                            <div className="flex gap-1">
                              <Button onClick={() => handleEditRule(rule)} size="icon" variant="ghost">
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <Button onClick={() => handleTemplateMapping(rule)} size="icon" variant="ghost">
                                <FileCode className="w-4 h-4" />
                              </Button>
                              <Button onClick={() => handleDeleteRule(rule.id)} size="icon" variant="ghost">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Rule Editor */}
          {currentStep === 2 && isRuleEditorOpen && editingRule && (
            <div className="p-6 space-y-6">
              <h3 className="text-lg font-medium">
                {wizardRules.find(r => r.id === editingRule.id) ? 'Edit Rule' : 'Add New Rule'}
              </h3>

              {ruleErrors.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <h4 className="text-sm font-medium text-red-800 mb-2">Please fix the following errors:</h4>
                  <ul className="list-disc list-inside space-y-1">
                    {ruleErrors.map((error, index) => (
                      <li key={index} className="text-sm text-red-700">{error}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
              <Label htmlFor="ruleName" className="mb-2 inline-block">
                Rule Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="ruleName"
                type="text"
                value={editingRule.name}
                onChange={(e) => {
                  updateEditingRule('name', e.target.value);
                  setRuleErrors([]);
                }}
                className="w-full"
                placeholder="Enter rule name"
              />
            </div>

              <div className="space-y-4 pt-4 border-t">
                <h4 className="text-sm font-medium">Email Filters</h4>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingRule.allEmail}
                    onChange={(e) => {
                      updateEditingRule('allEmail', e.target.checked);
                      setRuleErrors([]);
                    }}
                    className="w-4 h-4"
                  />
                  <span className="text-sm">All Emails</span>
                </label>

                <div>
                  <label className="flex items-center gap-2 cursor-pointer mb-2">
                    <input
                      type="checkbox"
                      checked={editingRule.fromEmail}
                      onChange={(e) => {
                        updateEditingRule('fromEmail', e.target.checked);
                        setRuleErrors([]);
                      }}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">From Email</span>
                  </label>
                  {editingRule.fromEmail && (
                    <TaggedInput
                      tags={editingRule.fromEmailList}
                      onChange={(tags) => {
                        updateEditingRule('fromEmailList', tags);
                        setRuleErrors([]);
                      }}
                      placeholder="Type email and press Enter"
                    />
                  )}
                </div>

                <div>
                  <label className="flex items-center gap-2 cursor-pointer mb-2">
                    <input
                      type="checkbox"
                      checked={editingRule.toEmail}
                      onChange={(e) => {
                        updateEditingRule('toEmail', e.target.checked);
                        setRuleErrors([]);
                      }}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">To Email</span>
                  </label>
                  {editingRule.toEmail && (
                    <TaggedInput
                      tags={editingRule.toEmailList}
                      onChange={(tags) => {
                        updateEditingRule('toEmailList', tags);
                        setRuleErrors([]);
                      }}
                      placeholder="Type email and press Enter"
                    />
                  )}
                </div>

                <div>
                  <label className="flex items-center gap-2 cursor-pointer mb-2">
                    <input
                      type="checkbox"
                      checked={editingRule.subject}
                      onChange={(e) => {
                        updateEditingRule('subject', e.target.checked);
                        setRuleErrors([]);
                      }}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">Subject</span>
                  </label>
                  {editingRule.subject && (
                    <input
                      type="text"
                      value={editingRule.subjectText}
                      onChange={(e) => {
                        updateEditingRule('subjectText', e.target.value);
                        setRuleErrors([]);
                      }}
                      className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter subject text (min 2 characters)"
                    />
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button onClick={handleCancelRule} variant="outline">Cancel</Button>
                <Button onClick={handleSaveRule}>Save Rule</Button>
              </div>
            </div>
          )}

          {/* Step 3: Mail Settings */}
          {currentStep === 3 && (
            <div className="p-6 space-y-6">
              <h3 className="text-lg font-medium">Mail Settings</h3>

              {/* 1. Email Action Section */}
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-muted-foreground">Email Action</h4>
                
                <RadioGroup
                  value={wizardFormData.mailAction}
                  onValueChange={(value) => updateWizardFormField('mailAction', value)}
                  className="grid grid-cols-1 gap-3"
                >
                  {/* Option: Mark as Read */}
                  <div 
                    className="flex items-start gap-3 p-3 border rounded-md cursor-pointer transition-colors hover:bg-muted/50 has-[[data-state=checked]]:border-primary"
                    onClick={() => updateWizardFormField('mailAction', 'mark_read')}
                  >
                    <RadioGroupItem value="mark_read" id="mark_read" className="mt-1" />
                    <div className="space-y-1 cursor-pointer">
                      <Label htmlFor="mark_read" className="text-sm font-medium leading-none cursor-pointer">
                        Mark as Read
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Mark processed emails as read
                      </p>
                    </div>
                  </div>

                  {/* Option: Move to Archive */}
                  <div 
                    className="flex items-start gap-3 p-3 border rounded-md cursor-pointer transition-colors hover:bg-muted/50 has-[[data-state=checked]]:border-primary"
                    onClick={() => updateWizardFormField('mailAction', 'move_to_archive')}
                  >
                    <RadioGroupItem value="move_to_archive" id="move_to_archive" className="mt-1" />
                    <div className="space-y-1 cursor-pointer">
                      <Label htmlFor="move_to_archive" className="text-sm font-medium leading-none cursor-pointer">
                        Move to Archive
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Move processed emails to archive folder
                      </p>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              {/* 2. Additional Options Section */}
              <div className="space-y-4 pt-6 border-t">
                <h4 className="text-sm font-medium text-muted-foreground">Additional Options</h4>

                <div className="grid grid-cols-1 gap-3">
                  {/* Option: Save Conversation */}
                  <div 
                    className="flex items-start gap-3 p-3 border rounded-md cursor-pointer transition-colors hover:bg-muted/50"
                    onClick={() => updateWizardFormField('saveConversation', !wizardFormData.saveConversation)}
                  >
                    <Checkbox
                      id="saveConversation"
                      checked={wizardFormData.saveConversation}
                      onCheckedChange={(checked) => updateWizardFormField('saveConversation', !!checked)}
                      className="mt-1"
                    />
                    <div className="space-y-1 cursor-pointer">
                      <Label htmlFor="saveConversation" className="text-sm font-medium leading-none cursor-pointer">
                        Save Conversation
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Save the entire email conversation thread
                      </p>
                    </div>
                  </div>

                  {/* Option: Save Attachment Separate */}
                  <div 
                    className="flex items-start gap-3 p-3 border rounded-md cursor-pointer transition-colors hover:bg-muted/50"
                    onClick={() => updateWizardFormField('saveAttachmentSeparate', !wizardFormData.saveAttachmentSeparate)}
                  >
                    <Checkbox
                      id="saveAttachmentSeparate"
                      checked={wizardFormData.saveAttachmentSeparate}
                      onCheckedChange={(checked) => updateWizardFormField('saveAttachmentSeparate', !!checked)}
                      className="mt-1"
                    />
                    <div className="space-y-1 cursor-pointer">
                      <Label htmlFor="saveAttachmentSeparate" className="text-sm font-medium leading-none cursor-pointer">
                        Save Attachment as Separate File
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Save email attachments as separate files
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Summary */}
          {currentStep === 4 && (
            <div className="p-6 space-y-6">
              <h3 className="text-lg font-medium">Summary</h3>

              {saveError && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <h4 className="text-sm font-medium text-red-800 mb-1">Error</h4>
                  <p className="text-sm text-red-700">{saveError}</p>
                </div>
              )}

              <div className="space-y-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-blue-900 mb-3">Email Setup</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-700">Profile Name:</span>
                      <span className="font-medium">{wizardFormData.profileName || 'Not set'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-700">Email Address:</span>
                      <span className="font-medium">{wizardFormData.userName || 'Not set'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-700">Mail Folder:</span>
                      <span className="font-medium">{wizardFormData.mailFolder || 'Not set'}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-blue-900 mb-3">Rules</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-700">Total Rules:</span>
                      <span className="font-medium">{wizardRules.length} rule(s) configured</span>
                    </div>
                    {wizardRules.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {wizardRules.map((rule, index) => (
                          <div key={rule.id} className="bg-white rounded p-2 border border-green-200">
                            <div className="font-medium text-gray-900">{index + 1}. {rule.name}</div>
                            <div className="text-xs text-gray-600 mt-1">
                              {rule.templateMapping?.template && `Template: ${rule.templateMapping.template}`}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-blue-900 mb-3">Mail Settings</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-700">Email Action:</span>
                      <span className="font-medium">{wizardFormData.mailAction === 'mark_read' ? 'Mark as Read' : 'Move to Archive'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-700">Save Conversation:</span>
                      <span className="font-medium">{wizardFormData.saveConversation ? 'Yes' : 'No'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-700">Save Attachment Separate:</span>
                      <span className="font-medium">{wizardFormData.saveAttachmentSeparate ? 'Yes' : 'No'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-green-600">
              <Check className="w-5 h-5" />
              Success
            </DialogTitle>
            <DialogDescription>
              Email rule configuration has been {wizardMode === 'add' ? 'created' : 'updated'} successfully!
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={handleCloseSuccessDialog}>
              OK
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}