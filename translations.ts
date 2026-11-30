import { LanguageCode } from '../types';

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  nativeName: string;
  speechLocale: string;
  sampleVoicePhrase: string;
}

export const LANGUAGES: LanguageOption[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    speechLocale: 'en-IN',
    sampleVoicePhrase:
      'Today I worked 8 hours for Ramesh Contractor doing masonry work, agreed daily wage 800 rupees',
  },
  {
    code: 'kn',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    speechLocale: 'kn-IN',
    sampleVoicePhrase:
      'ಇಂದು ರಮೇಶ್ ಮೇಸ್ತ್ರಿ ಹತ್ತಿರ 8 ಗಂಟೆ ಗಾರೆ ಕೆಲಸ ಮಾಡಿದೆ, ದಿನದ ಕೂಲಿ 800 ರೂಪಾಯಿ',
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    speechLocale: 'hi-IN',
    sampleVoicePhrase:
      'आज मैंने रमेश ठेकेदार के पास 8 घंटे राजमिस्त्री का काम किया, तय दिहाड़ी 800 रुपये',
  },
  {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    speechLocale: 'ta-IN',
    sampleVoicePhrase:
      'இன்று ரமேஷ் மேஸ்திரி இடத்தில் 8 மணி நேரம் கொத்தனார் வேலை செய்தேன், தினக்கூலி 800 ரூபாய்',
  },
  {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    speechLocale: 'te-IN',
    sampleVoicePhrase:
      'ఈరోజు రమేష్ మేస్త్రీ దగ్గర 8 గంటలు తాపీ పని చేశాను, రోజు కూలీ 800 రూపాయలు',
  },
];

export interface UIStrings {
  appTagline: string;
  nav: {
    dashboard: string;
    diary: string;
    calculator: string;
    payments: string;
    history: string;
    rights: string;
    speakToLog: string;
  };
  languageLabel: string;
  dashboard: {
    greetingPrefix: string;
    welcomeTitle: string;
    welcomeSubtitle: string;
    speakButton: string;
    quickLogManual: string;
    quickAddPayment: string;
    quickCalculate: string;
    quickRights: string;
    kpiWorkingDays: string;
    kpiHours: string;
    kpiExpected: string;
    kpiReceived: string;
    kpiOutstanding: string;
    todaySummaryTitle: string;
    todayRecordsCount: string;
    noWorkToday: string;
    recentEntriesTitle: string;
    viewAllHistory: string;
    demoBanner: string;
    loadDemoButton: string;
    clearDemoButton: string;
    emptyTitle: string;
    emptyDesc: string;
  };
  diary: {
    title: string;
    subtitle: string;
    liveMicBtn: string;
    stopMicBtn: string;
    noiseSafeBtn: string;
    stopAudioBtn: string;
    analyzingText: string;
    trySampleBtn: string;
    sampleLabel: string;
    transcriptLabel: string;
    transcriptPlaceholder: string;
    analyzeTextBtn: string;
    reviewTitle: string;
    reviewSubtitle: string;
    listenSummaryBtn: string;
    missingWarningTitle: string;
    missingWarningDesc: string;
    unclearWarning: string;
    employerLabel: string;
    employerPlaceholder: string;
    workTypeLabel: string;
    workTypePlaceholder: string;
    dateLabel: string;
    workingDaysLabel: string;
    hoursLabel: string;
    hoursPerDayLabel: string;
    wageLabel: string;
    advanceReceivedLabel: string;
    additionalPaymentLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    calculatedExpectedLabel: string;
    totalHoursHint: string;
    paymentsPreviewLabel: string;
    balancePreviewLabel: string;
    autoPaymentSavedNote: string;
    confirmCheckbox: string;
    confirmSaveBtn: string;
    resetBtn: string;
    savedSuccess: string;
    validationError: string;
    statusReady: string;
    statusRecording: string;
    statusPaused: string;
    statusProcessing: string;
    statusCompleted: string;
    statusNeedsCorrection: string;
    statusError: string;
    pauseRecordingBtn: string;
    resumeRecordingBtn: string;
    cancelRecordingBtn: string;
    retryRecordingBtn: string;
    stopAndProcessBtn: string;
    selectLanguageLabel: string;
    workerNameLabel: string;
    hourlyWageLabel: string;
    hoursInputModePerDay: string;
    hoursInputModeTotal: string;
    totalWageExplicitLabel: string;
    extractedPaymentsTitle: string;
    clarificationTitle: string;
    confirmationCardTitle: string;
    editDetailsBtn: string;
    cancelConfirmBtn: string;
    duplicateRecordError: string;
    postSaveSummaryTitle: string;
    aiExtractedBadge: string;
    fallbackExtractedBadge: string;
    fallbackNoticeTitle: string;
    retryAiExtractBtn: string;
    manualEditAlternativeBtn: string;
    editTranscriptHint: string;
  };
  calculator: {
    title: string;
    subtitle: string;
    modeManual: string;
    modeFromRecords: string;
    selectEmployerLabel: string;
    allEmployersOption: string;
    workingDaysLabel: string;
    hoursPerDayLabel: string;
    standardDayLabel: string;
    agreedWageLabel: string;
    overtimeRateLabel: string;
    overtimeNormal: string;
    overtime15: string;
    overtime2x: string;
    paymentsReceivedLabel: string;
    regularWagesLabel: string;
    overtimeWagesLabel: string;
    totalExpectedLabel: string;
    actualPaidLabel: string;
    balanceTitle: string;
    statusUnderpaid: string;
    statusSettled: string;
    statusOverpaid: string;
    formulaNote: string;
  };
  payments: {
    title: string;
    subtitle: string;
    addTitle: string;
    employerLabel: string;
    employerPlaceholder: string;
    amountLabel: string;
    dateLabel: string;
    typeLabel: string;
    typeAdvance: string;
    typePartial: string;
    typeFull: string;
    notesLabel: string;
    savePaymentBtn: string;
    ledgerTitle: string;
    transactionsTitle: string;
    noPayments: string;
    expectedCol: string;
    paidCol: string;
    advanceCol: string;
    outstandingCol: string;
    deleteConfirm: string;
    duplicateError: string;
    totalExpectedLabel: string;
    totalReceivedLabel: string;
    totalOutstandingLabel: string;
  };
  history: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filterAll: string;
    filterUnpaid: string;
    filterPartial: string;
    filterPaid: string;
    exportCsvBtn: string;
    noRecords: string;
    editBtn: string;
    deleteBtn: string;
    saveEditBtn: string;
    cancelBtn: string;
    confirmDeleteTitle: string;
    confirmDeleteDesc: string;
    statusPaid: string;
    statusPartial: string;
    statusUnpaid: string;
    demoTag: string;
  };
  rights: {
    title: string;
    subtitle: string;
    disclaimerTitle: string;
    disclaimerBody: string;
    listenBtn: string;
    stopListenBtn: string;
    askTitle: string;
    askPlaceholder: string;
    askVoiceBtn: string;
    askSubmitBtn: string;
    askingStatus: string;
    answerLabel: string;
    helplinesTitle: string;
  };
  receipt: {
    buttonLabel: string;
    title: string;
    subtitle: string;
    receiptNoLabel: string;
    issueDateLabel: string;
    workerNameLabel: string;
    workerNamePlaceholder: string;
    workerNameRequiredError: string;
    saveWorkerNameBtn: string;
    employerLabel: string;
    workDetailsHeading: string;
    workTypeLabel: string;
    workDateLabel: string;
    workDatesRangeLabel: string;
    workingDaysHoursLabel: string;
    hoursWorkedLabel: string;
    agreedDailyWageLabel: string;
    recordExpectedLabel: string;
    recordStatusLabel: string;
    wageSummaryHeading: string;
    wageSummaryScopeNote: string;
    employerTotalsHoursDaysLabel: string;
    totalExpectedWagesLabel: string;
    advancesReceivedLabel: string;
    additionalPaymentsLabel: string;
    outstandingBalanceLabel: string;
    excessAdvanceLabel: string;
    downloadPdfBtn: string;
    generatingPdfText: string;
    shareReceiptBtn: string;
    copyTextBtn: string;
    copiedTextSuccess: string;
    closeBtn: string;
    footerNote: string;
    demoNotice: string;
  };
  sync: {
    onlineSynced: string;
    offlineMode: string;
    pendingLabel: string;
    syncingLabel: string;
    syncNowBtn: string;
    savedOfflineNote: string;
    offlineAiNote: string;
  };
  analytics: {
    title: string;
    subtitle: string;
    weeklyTab: string;
    monthlyTab: string;
    hoursLabel: string;
    expectedLabel: string;
    receivedLabel: string;
    outstandingLabel: string;
    emptyState: string;
    periodCol: string;
  };
  resources: {
    sectionTitle: string;
    sectionSubtitle: string;
    visitPortalBtn: string;
    stepsLabel: string;
  };
  privacy: {
    buttonLabel: string;
    hideAmountsBtn: string;
    showAmountsBtn: string;
    modalTitle: string;
    noticeHeading: string;
    noticePoints: string[];
    exportHeading: string;
    exportJsonBtn: string;
    exportCsvBtn: string;
    deleteHeading: string;
    deleteWarning: string;
    deleteBtn: string;
    confirmDeletePrompt: string;
    confirmDeleteBtn: string;
    cancelBtn: string;
    deletedSuccess: string;
  };
  auth: {
    screenTitle: string;
    screenSubtitle: string;
    loginTab: string;
    registerTab: string;
    workerNameLabel: string;
    workerNamePlaceholder: string;
    mobileLabel: string;
    mobilePlaceholder: string;
    pinLabel: string;
    pinPlaceholder: string;
    confirmPinLabel: string;
    confirmPinPlaceholder: string;
    showPinBtn: string;
    hidePinBtn: string;
    loginBtn: string;
    registerBtn: string;
    loggingInText: string;
    registeringText: string;
    logoutBtn: string;
    signedInAs: string;
    otpNoticeTitle: string;
    otpNoticeBody: string;
    demoButton: string;
    demoSubtext: string;
    demoActiveBadge: string;
    demoActiveBanner: string;
    signInFromDemoBtn: string;
    sessionExpiredError: string;
    pinMismatchError: string;
    mobileInvalidError: string;
    pinShortError: string;
    nameRequiredError: string;
    accountNotFoundError: string;
    incorrectPinError: string;
    mobileAlreadyRegisteredError: string;
    isolationNote: string;
  };
  errors: {
    micUnsupported: string;
    micDenied: string;
    micNotFound: string;
    micBusy: string;
    noSpeechDetected: string;
    genericMicError: string;
    networkError: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, UIStrings> = {
  en: {
    appTagline: 'Your Voice. Your Work. Your Rights.',
    nav: {
      dashboard: 'Dashboard',
      diary: 'Voice Diary',
      calculator: 'Calculator',
      payments: 'Payments',
      history: 'History',
      rights: 'Rights',
      speakToLog: 'Speak to Log',
    },
    languageLabel: 'Language',
    dashboard: {
      greetingPrefix: 'Namaste',
      welcomeTitle: 'Track every day of work with your voice',
      welcomeSubtitle:
        'Record employer, hours, and agreed wages clearly. Never lose track of advances or pending pay.',
      speakButton: 'Speak to Log Work',
      quickLogManual: 'Enter Manually',
      quickAddPayment: 'Record Payment',
      quickCalculate: 'Wage Calculator',
      quickRights: 'Know Your Rights',
      kpiWorkingDays: 'Total Working Days',
      kpiHours: 'Total Hours Logged',
      kpiExpected: 'Expected Wages',
      kpiReceived: 'Payments Received',
      kpiOutstanding: 'Balance Due',
      todaySummaryTitle: "Today's Work Summary",
      todayRecordsCount: 'entries logged today',
      noWorkToday: 'No work logged for today yet. Tap the microphone to speak your work details.',
      recentEntriesTitle: 'Recent Work Records',
      viewAllHistory: 'View Full History',
      demoBanner: 'Sample Demo Data is currently loaded for preview. Real entries you save stay separate.',
      loadDemoButton: 'Load Sample Demo Data',
      clearDemoButton: 'Clear Demo Data',
      emptyTitle: 'Your wage diary is ready',
      emptyDesc:
        'Start by speaking your work details in your language, or load clearly labelled sample records to explore.',
    },
    diary: {
      title: 'Voice Wage Diary',
      subtitle:
        'Speak naturally in English, Kannada, Hindi, Tamil, Telugu, or mixed words. Review the details and confirm before saving.',
      liveMicBtn: 'Tap Microphone & Speak',
      stopMicBtn: 'Stop Listening',
      noiseSafeBtn: 'Noisy Site? Record Clip',
      stopAudioBtn: 'Stop & Transcribe',
      analyzingText: 'Understanding your speech...',
      trySampleBtn: 'Test with Sample Phrase',
      sampleLabel: 'Example you can say:',
      transcriptLabel: 'Spoken Words / Manual Note',
      transcriptPlaceholder:
        'Speak using the microphone above, or type here (e.g. Worked 8 hours for Suresh Contractor doing painting, daily wage 750)...',
      analyzeTextBtn: 'Extract Details',
      reviewTitle: 'Confirm Work Record Before Saving',
      reviewSubtitle:
        'Check every detail below. We never guess or invent wages — please fill or speak any missing fields.',
      listenSummaryBtn: 'Listen to Summary',
      missingWarningTitle: 'Some details were not heard clearly',
      missingWarningDesc: 'Please speak again or type the missing fields highlighted below:',
      unclearWarning:
        'Speech was unclear or noisy. Please repeat clearly closer to the mic, or fill the fields manually below.',
      employerLabel: 'Employer / Contractor Name',
      employerPlaceholder: 'e.g. Ramesh Contractor',
      workTypeLabel: 'Work Type',
      workTypePlaceholder: 'e.g. Masonry, Painting, Loading',
      dateLabel: 'Work Date',
      workingDaysLabel: 'Number of Working Days',
      hoursLabel: 'Hours Worked',
      hoursPerDayLabel: 'Hours Worked per Day',
      wageLabel: 'Agreed Daily Wage (₹ for 8 hrs)',
      advanceReceivedLabel: 'Advance Received (₹, Optional)',
      additionalPaymentLabel: 'Additional Payment Received (₹, Optional)',
      notesLabel: 'Notes (Optional)',
      notesPlaceholder: 'Site name or extra details',
      calculatedExpectedLabel: 'Calculated Expected Wage',
      totalHoursHint: 'total hrs',
      paymentsPreviewLabel: 'Payments Being Logged',
      balancePreviewLabel: 'Estimated Balance Due',
      autoPaymentSavedNote: 'Work record and payment entry saved to your ledger.',
      confirmCheckbox: 'I confirm these work hours and agreed wage details are accurate.',
      confirmSaveBtn: 'Confirm & Save Work Record',
      resetBtn: 'Clear Form',
      savedSuccess: 'Work record saved to your ledger.',
      validationError: 'Please provide Employer, Work Type, Date, Working Days (> 0), Hours (> 0), and Agreed Wage (> 0).',
      statusReady: 'Ready',
      statusRecording: 'Listening',
      statusPaused: 'Paused',
      statusProcessing: 'Processing',
      statusCompleted: 'Extraction completed',
      statusNeedsCorrection: 'Needs correction',
      statusError: 'Error',
      pauseRecordingBtn: 'Pause',
      resumeRecordingBtn: 'Resume',
      cancelRecordingBtn: 'Cancel',
      retryRecordingBtn: 'Retry Recording',
      stopAndProcessBtn: 'Stop & Extract',
      selectLanguageLabel: 'Speak in Language',
      workerNameLabel: 'Worker Name (Optional)',
      hourlyWageLabel: 'Hourly Rate (₹ / hr, Optional)',
      hoursInputModePerDay: 'Hours per day',
      hoursInputModeTotal: 'Total hours',
      totalWageExplicitLabel: 'Spoken Total Wage (₹, Reference)',
      extractedPaymentsTitle: 'Extracted Payment Entries',
      clarificationTitle: 'Quick Questions Before Saving',
      confirmationCardTitle: 'Voice Confirmation Summary',
      editDetailsBtn: 'Edit',
      cancelConfirmBtn: 'Cancel',
      duplicateRecordError: 'A matching work record already exists for this employer, work type, and date.',
      postSaveSummaryTitle: 'Saved & Calculated Summary',
      aiExtractedBadge: 'Extracted by AI',
      fallbackExtractedBadge: 'Local fallback extraction',
      fallbackNoticeTitle: 'Local fallback extraction was used',
      retryAiExtractBtn: 'Retry AI Extraction',
      manualEditAlternativeBtn: 'Review & Edit Manually',
      editTranscriptHint: 'You can edit the spoken words above before extracting again.',
    },
    calculator: {
      title: 'Wage Calculator & Discrepancy Check',
      subtitle:
        'Verify expected earnings against payments received and spot underpayments immediately.',
      modeManual: 'Manual Calculation',
      modeFromRecords: 'From Saved Records',
      selectEmployerLabel: 'Select Employer',
      allEmployersOption: 'All Employers Combined',
      workingDaysLabel: 'Working Days',
      hoursPerDayLabel: 'Average Hours per Day',
      standardDayLabel: 'Standard Workday (Hours)',
      agreedWageLabel: 'Agreed Daily Wage (₹)',
      overtimeRateLabel: 'Overtime Multiplier',
      overtimeNormal: '1x (Pro-rata)',
      overtime15: '1.5x',
      overtime2x: '2x (Statutory Overtime)',
      paymentsReceivedLabel: 'Total Payments Received (₹)',
      regularWagesLabel: 'Regular Wages',
      overtimeWagesLabel: 'Overtime Wages',
      totalExpectedLabel: 'Total Expected Earnings',
      actualPaidLabel: 'Payments Received',
      balanceTitle: 'Wage Comparison Result',
      statusUnderpaid: 'Discrepancy / Balance Owed to You',
      statusSettled: 'Wages Fully Settled',
      statusOverpaid: 'Advance / Excess Paid',
      formulaNote: 'Standard hourly rate = Agreed Daily Wage ÷ Standard Day Hours.',
    },
    payments: {
      title: 'Payment Tracker',
      subtitle: 'Log advances, partial settlements, and full wage payments by employer.',
      addTitle: 'Record a Payment Received',
      employerLabel: 'Employer / Contractor Name',
      employerPlaceholder: 'Select or type employer name',
      amountLabel: 'Amount Received (₹)',
      dateLabel: 'Payment Date',
      typeLabel: 'Payment Type',
      typeAdvance: 'Advance Payment',
      typePartial: 'Partial Payment',
      typeFull: 'Full Payment',
      notesLabel: 'Note (Optional)',
      savePaymentBtn: 'Save Payment',
      ledgerTitle: 'Employer Wage & Balance Ledger',
      transactionsTitle: 'Payment History',
      noPayments: 'No payments recorded yet.',
      expectedCol: 'Expected',
      paidCol: 'Paid',
      advanceCol: 'Advances',
      outstandingCol: 'Outstanding',
      deleteConfirm: 'Remove this payment entry?',
      duplicateError: 'A matching payment for this employer, date, type, and amount is already recorded.',
      totalExpectedLabel: 'Total Earnings',
      totalReceivedLabel: 'Amount Received',
      totalOutstandingLabel: 'Outstanding Balance',
    },
    history: {
      title: 'Work History',
      subtitle: 'Complete log of your saved work days, hours, wages, and payment status.',
      searchPlaceholder: 'Search employer or work type...',
      filterAll: 'All',
      filterUnpaid: 'Unpaid',
      filterPartial: 'Partial',
      filterPaid: 'Paid',
      exportCsvBtn: 'Export CSV',
      noRecords: 'No work records match your search.',
      editBtn: 'Edit',
      deleteBtn: 'Delete',
      saveEditBtn: 'Save Changes',
      cancelBtn: 'Cancel',
      confirmDeleteTitle: 'Delete Work Record?',
      confirmDeleteDesc: 'This will permanently remove this work record from your ledger.',
      statusPaid: 'Paid',
      statusPartial: 'Partial',
      statusUnpaid: 'Unpaid',
      demoTag: 'Demo Data',
    },
    rights: {
      title: 'Workplace Rights Assistant',
      subtitle: 'Simple, clear information about Indian labour protections in your language.',
      disclaimerTitle: 'General Information — Not Verified Legal Advice',
      disclaimerBody:
        'This guide provides general awareness of Indian workplace laws. For verified legal advice on your specific case, contact a Labour Officer or free NALSA Legal Aid (15100).',
      listenBtn: 'Listen',
      stopListenBtn: 'Stop Audio',
      askTitle: 'Ask a Workplace Rights Question',
      askPlaceholder: 'Ask about unpaid wages, overtime, safety, or e-Shram...',
      askVoiceBtn: 'Speak Question',
      askSubmitBtn: 'Get Simple Explanation',
      askingStatus: 'Preparing explanation in your language...',
      answerLabel: 'Rights Information',
      helplinesTitle: 'Official Worker Helplines (India)',
    },
    receipt: {
      buttonLabel: 'Receipt',
      title: 'Digital Wage Receipt',
      subtitle: 'Official summary generated from your saved work & payment records.',
      receiptNoLabel: 'Receipt No.',
      issueDateLabel: 'Issued On',
      workerNameLabel: 'Worker Name',
      workerNamePlaceholder: 'Enter your full name (required for PDF)',
      workerNameRequiredError: 'Please enter your name above before downloading or sharing the receipt.',
      saveWorkerNameBtn: 'Save Name',
      employerLabel: 'Employer / Contractor',
      workDetailsHeading: 'Work Record Details',
      workTypeLabel: 'Work Type',
      workDateLabel: 'Work Date',
      workDatesRangeLabel: 'Employer Work Dates',
      workingDaysHoursLabel: 'Days & Hours (This Entry)',
      hoursWorkedLabel: 'Hours Worked',
      agreedDailyWageLabel: 'Agreed Daily Wage (8 hrs)',
      recordExpectedLabel: 'Expected Wage (This Entry)',
      recordStatusLabel: 'Record Payment Status',
      wageSummaryHeading: 'Wage & Payment Ledger Summary',
      wageSummaryScopeNote: 'Totals across all saved records with this employer',
      employerTotalsHoursDaysLabel: 'Total Days & Hours (Employer)',
      totalExpectedWagesLabel: 'Total Expected Wages',
      advancesReceivedLabel: 'Advances Received',
      additionalPaymentsLabel: 'Additional Payments',
      outstandingBalanceLabel: 'Outstanding Balance',
      excessAdvanceLabel: 'Advance / Excess Balance',
      downloadPdfBtn: 'Download PDF',
      generatingPdfText: 'Preparing PDF...',
      shareReceiptBtn: 'Share Receipt',
      copyTextBtn: 'Copy Text',
      copiedTextSuccess: 'Receipt details copied to clipboard.',
      closeBtn: 'Close',
      footerNote: 'Record generated by ShramSaathi from saved entries — not a legally verified document. Currency: Indian Rupees (₹).',
      demoNotice: 'Sample Demo Record — for preview only',
    },
    sync: {
      onlineSynced: 'Online · Synced',
      offlineMode: 'Offline · Saving locally',
      pendingLabel: 'pending sync',
      syncingLabel: 'Syncing...',
      syncNowBtn: 'Sync Now',
      savedOfflineNote: 'Saved offline on this device. It will sync automatically when internet returns.',
      offlineAiNote: 'Internet is offline. Voice AI extraction needs internet, or enter details manually below to save offline.',
    },
    analytics: {
      title: 'Earnings Analytics',
      subtitle: 'Calculated from your actual saved work records and payments.',
      weeklyTab: 'Weekly',
      monthlyTab: 'Monthly',
      hoursLabel: 'Working Hours',
      expectedLabel: 'Expected Earnings',
      receivedLabel: 'Received Payments',
      outstandingLabel: 'Outstanding Wages',
      emptyState: 'Save work entries or load demo records to view weekly and monthly charts.',
      periodCol: 'Period',
    },
    resources: {
      sectionTitle: 'Official Labour Department Resources & Grievance Channels',
      sectionSubtitle: 'Verified Government of India portals for wage complaints, e-Shram welfare, and free legal aid.',
      visitPortalBtn: 'Open Official Portal',
      stepsLabel: 'How to use:',
    },
    privacy: {
      buttonLabel: 'Privacy & Data',
      hideAmountsBtn: 'Hide Amounts',
      showAmountsBtn: 'Show Amounts',
      modalTitle: 'Data Protection & Privacy Controls',
      noticeHeading: 'Privacy Notice',
      noticePoints: [
        'Your work records, payment entries, and optional worker name are stored only for your ledger on your device and app storage.',
        'ShramSaathi never sells your personal details, never runs advertising trackers, and keeps API keys strictly on the server.',
        'When sharing a PDF wage receipt, review the details first before sending it to an employer or third party.',
      ],
      exportHeading: 'Export Your Records',
      exportJsonBtn: 'Download Full Backup (JSON)',
      exportCsvBtn: 'Download Work History (CSV)',
      deleteHeading: 'Delete All Stored Data',
      deleteWarning: 'Permanently remove all saved work entries, payments, pending sync items, and your worker name from this device and server.',
      deleteBtn: 'Delete All My Data',
      confirmDeletePrompt: 'Are you sure? This permanently deletes all saved records and cannot be undone.',
      confirmDeleteBtn: 'Yes, Delete Everything',
      cancelBtn: 'Cancel',
      deletedSuccess: 'All stored work records, payments, and personal details have been deleted.',
    },
    auth: {
      screenTitle: 'Worker Account Sign In',
      screenSubtitle:
        'Keep your work diary, wage calculations, and payment history private and protected with your mobile number.',
      loginTab: 'Login',
      registerTab: 'New Worker Registration',
      workerNameLabel: 'Your Full Name',
      workerNamePlaceholder: 'e.g. Raju Kumar',
      mobileLabel: '10-Digit Mobile Number',
      mobilePlaceholder: '9876543210',
      pinLabel: 'Secret PIN / Password (4+ digits)',
      pinPlaceholder: 'Enter your PIN',
      confirmPinLabel: 'Confirm PIN / Password',
      confirmPinPlaceholder: 'Re-enter your PIN',
      showPinBtn: 'Show',
      hidePinBtn: 'Hide',
      loginBtn: 'Sign In to My Diary',
      registerBtn: 'Create Private Account',
      loggingInText: 'Signing in...',
      registeringText: 'Creating account...',
      logoutBtn: 'Logout',
      signedInAs: 'Worker',
      otpNoticeTitle: 'Mobile SMS OTP Not Configured',
      otpNoticeBody:
        'Genuine SMS OTP verification requires Firebase Authentication (Phone Sign-In) or an SMS provider to be configured. No fake OTP is used here—please sign in with your mobile number and secret PIN, or explore Demo Mode.',
      demoButton: 'Explore Demo Mode (No Account Needed)',
      demoSubtext:
        'Opens temporary sample records in memory only. Your real records and other workers’ data remain completely separate.',
      demoActiveBadge: 'Demo Mode',
      demoActiveBanner:
        'Demo Mode is active: changes are temporary sample records and are never saved to any real worker account.',
      signInFromDemoBtn: 'Sign In / Register',
      sessionExpiredError: 'Your session ended. Please sign in again to view your saved records.',
      pinMismatchError: 'The two PINs do not match. Please enter the same PIN in both boxes.',
      mobileInvalidError: 'Please enter a valid 10-digit Indian mobile number (starting with 6–9).',
      pinShortError: 'Please enter a PIN or password of at least 4 characters.',
      nameRequiredError: 'Please enter your name (at least 2 characters).',
      accountNotFoundError:
        'No worker account found for this mobile number. Please check the number or register a new account.',
      incorrectPinError: 'Incorrect PIN. Please check your PIN and try again.',
      mobileAlreadyRegisteredError:
        'This mobile number is already registered. Please sign in using the Login tab.',
      isolationNote: 'Each worker’s records are stored separately and cannot be viewed by other workers.',
    },
    errors: {
      micUnsupported:
        'Live speech recognition is not supported in this browser. Try "Noisy Site? Record Clip" or type below.',
      micDenied:
        'Microphone access was blocked. Please allow microphone permission in your browser settings or enter details manually.',
      micNotFound:
        'No microphone was found on this device. Please connect a mic or type your details manually.',
      micBusy:
        'Your microphone is currently busy in another app. Close other apps or enter details manually.',
      noSpeechDetected:
        'No clear voice detected. Please speak closer to the microphone or enter details manually.',
      genericMicError: 'Voice capture encountered an issue. Please repeat or type manually.',
      networkError: 'Could not reach server. Please check your connection and try again.',
    },
  },
  kn: {
    appTagline: 'ನಿಮ್ಮ ಧ್ವನಿ. ನಿಮ್ಮ ಕೆಲಸ. ನಿಮ್ಮ ಹಕ್ಕುಗಳು.',
    nav: {
      dashboard: 'ಮುಖಪುಟ',
      diary: 'ಧ್ವನಿ ಡೈರಿ',
      calculator: 'ಲೆಕ್ಕಾಚಾರ',
      payments: 'ಪಾವತಿಗಳು',
      history: 'ಇತಿಹಾಸ',
      rights: 'ಹಕ್ಕುಗಳು',
      speakToLog: 'ಮಾತನಾಡಿ ದಾಖಲಿಸಿ',
    },
    languageLabel: 'ಭಾಷೆ',
    dashboard: {
      greetingPrefix: 'ನಮಸ್ಕಾರ',
      welcomeTitle: 'ನಿಮ್ಮ ಧ್ವನಿಯಲ್ಲೇ ಪ್ರತಿದಿನದ ಕೆಲಸವನ್ನು ದಾಖಲಿಸಿ',
      welcomeSubtitle:
        'ಮಾಲೀಕರ ಹೆಸರು, ಕೆಲಸದ ಗಂಟೆಗಳು ಮತ್ತು ಒಪ್ಪಿದ ಕೂಲಿಯನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಬರೆದಿಡಿ. ಬಾಕಿ ಹಣದ ಲೆಕ್ಕ ತಪ್ಪದಿರಲಿ.',
      speakButton: 'ಮಾತನಾಡಿ ಕೆಲಸ ದಾಖಲಿಸಿ',
      quickLogManual: 'ಕೈಯಾರೆ ಬರೆಯಿರಿ',
      quickAddPayment: 'ಪಾವತಿ ದಾಖಲಿಸಿ',
      quickCalculate: 'ಕೂಲಿ ಲೆಕ್ಕ',
      quickRights: 'ನಿಮ್ಮ ಹಕ್ಕುಗಳು',
      kpiWorkingDays: 'ಒಟ್ಟು ಕೆಲಸದ ದಿನಗಳು',
      kpiHours: 'ಒಟ್ಟು ಕೆಲಸದ ಗಂಟೆಗಳು',
      kpiExpected: 'ನಿರೀಕ್ಷಿತ ಕೂಲಿ',
      kpiReceived: 'ಪಡೆದ ಹಣ',
      kpiOutstanding: 'ಬಾಕಿ ಹಣ',
      todaySummaryTitle: 'ಇಂದಿನ ಕೆಲಸದ ಸಾರಾಂಶ',
      todayRecordsCount: 'ಇಂದಿನ ದಾಖಲೆಗಳು',
      noWorkToday: 'ಇಂದು ಯಾವುದೇ ಕೆಲಸ ದಾಖಲಾಗಿಲ್ಲ. ಮೈಕ್ರೋಫೋನ್ ಒತ್ತಿ ಮಾತನಾಡಿ.',
      recentEntriesTitle: 'ಇತ್ತೀಚಿನ ಕೆಲಸದ ದಾಖಲೆಗಳು',
      viewAllHistory: 'ಎಲ್ಲಾ ಇತಿಹಾಸ ನೋಡಿ',
      demoBanner: 'ಮಾದರಿ (Demo) ದಾಖಲೆಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ. ನಿಮ್ಮ ನಿಜವಾದ ದಾಖಲೆಗಳು ಸುರಕ್ಷಿತವಾಗಿರುತ್ತವೆ.',
      loadDemoButton: 'ಮಾದರಿ ಡೇಟಾ ನೋಡಿ',
      clearDemoButton: 'ಮಾದರಿ ಡೇಟಾ ಅಳಿಸಿ',
      emptyTitle: 'ನಿಮ್ಮ ಕೂಲಿ ಡೈರಿ ಸಿದ್ಧವಾಗಿದೆ',
      emptyDesc: 'ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಮಾತನಾಡಿ ಕೆಲಸವನ್ನು ದಾಖಲಿಸಿ ಅಥವಾ ಮಾದರಿ ದಾಖಲೆಗಳನ್ನು ನೋಡಿ.',
    },
    diary: {
      title: 'ಧ್ವನಿ ಕೂಲಿ ಡೈರಿ',
      subtitle:
        'ಕನ್ನಡ, ಇಂಗ್ಲಿಷ್ ಅಥವಾ ಮಿಶ್ರ ಭಾಷೆಯಲ್ಲಿ ಮಾತನಾಡಿ. ಉಳಿಸುವ ಮೊದಲು ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ದೃಢೀಕರಿಸಿ.',
      liveMicBtn: 'ಮೈಕ್ ಒತ್ತಿ ಮಾತನಾಡಿ',
      stopMicBtn: 'ನಿಲ್ಲಿಸಿ',
      noiseSafeBtn: 'ಶಬ್ದ ಇದೆಯೇ? ಆಡಿಯೋ ರೆಕಾರ್ಡ್ ಮಾಡಿ',
      stopAudioBtn: 'ನಿಲ್ಲಿಸಿ ಮತ್ತು ಬರೆಯಿರಿ',
      analyzingText: 'ನಿಮ್ಮ ಮಾತನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಲಾಗುತ್ತಿದೆ...',
      trySampleBtn: 'ಮಾದರಿ ವಾಕ್ಯ ಪರೀಕ್ಷಿಸಿ',
      sampleLabel: 'ಹೀಗೆ ಮಾತನಾಡಬಹುದು:',
      transcriptLabel: 'ನೀವು ಹೇಳಿದ ಮಾತು / ಟಿಪ್ಪಣಿ',
      transcriptPlaceholder: 'ಮೇಲಿನ ಮೈಕ್ ಒತ್ತಿ ಮಾತನಾಡಿ ಅಥವಾ ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ...',
      analyzeTextBtn: 'ವಿವರಗಳನ್ನು ಪಡೆಯಿರಿ',
      reviewTitle: 'ಉಳಿಸುವ ಮೊದಲು ವಿವರಗಳನ್ನು ದೃಢೀಕರಿಸಿ',
      reviewSubtitle:
        'ಕೆಳಗಿನ ವಿವರಗಳನ್ನು ಗಮನಿಸಿ. ನಾವು ಎಂದಿಗೂ ಕೂಲಿಯನ್ನು ಊಹಿಸಿ ಬರೆಯುವುದಿಲ್ಲ — ಬಿಟ್ಟ ವಿವರಗಳನ್ನು ನೀವೇ ತುಂಬಿ.',
      listenSummaryBtn: 'ಸಾರಾಂಶ ಕೇಳಿ',
      missingWarningTitle: 'ಕೆಲವು ವಿವರಗಳು ಸ್ಪಷ್ಟವಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ',
      missingWarningDesc: 'ದಯವಿಟ್ಟು ಮತ್ತೆ ಮಾತನಾಡಿ ಅಥವಾ ಬಿಟ್ಟ ವಿವರಗಳನ್ನು ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ:',
      unclearWarning: 'ಧ್ವನಿ ಸ್ಪಷ್ಟವಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ಮೈಕ್ ಹತ್ತಿರ ಮತ್ತೆ ಹೇಳಿ ಅಥವಾ ಕೈಯಾರೆ ತುಂಬಿ.',
      employerLabel: 'ಮಾಲೀಕರು / ಮೇಸ್ತ್ರಿ ಹೆಸರು',
      employerPlaceholder: 'ಉದಾ: ರಮೇಶ್ ಮೇಸ್ತ್ರಿ',
      workTypeLabel: 'ಕೆಲಸದ ವಿಧ',
      workTypePlaceholder: 'ಉದಾ: ಗಾರೆ ಕೆಲಸ, ಪೇಂಟಿಂಗ್',
      dateLabel: 'ಕೆಲಸದ ದಿನಾಂಕ',
      workingDaysLabel: 'ಕೆಲಸದ ದಿನಗಳು',
      hoursLabel: 'ಕೆಲಸ ಮಾಡಿದ ಗಂಟೆಗಳು',
      hoursPerDayLabel: 'ದಿನಕ್ಕೆ ಕೆಲಸದ ಗಂಟೆಗಳು',
      wageLabel: 'ಒಪ್ಪಿದ ದಿನದ ಕೂಲಿ (₹ / 8 ಗಂಟೆ)',
      advanceReceivedLabel: 'ಪಡೆದ ಮುಂಗಡ ಹಣ (₹, ಐಚ್ಛಿಕ)',
      additionalPaymentLabel: 'ಪಡೆದ ಹೆಚ್ಚುವರಿ ಪಾವತಿ (₹, ಐಚ್ಛಿಕ)',
      notesLabel: 'ಹೆಚ್ಚುವರಿ ಮಾಹಿತಿ (ಐಚ್ಛಿಕ)',
      notesPlaceholder: 'ಸ್ಥಳ ಅಥವಾ ಇತರ ವಿವರ',
      calculatedExpectedLabel: 'ಲೆಕ್ಕ ಹಾಕಿದ ನಿರೀಕ್ಷಿತ ಕೂಲಿ',
      totalHoursHint: 'ಒಟ್ಟು ಗಂಟೆ',
      paymentsPreviewLabel: 'ದಾಖಲಾಗುವ ಪಾವತಿಗಳು',
      balancePreviewLabel: 'ಅಂದಾಜು ಬಾಕಿ ಹಣ',
      autoPaymentSavedNote: 'ಕೆಲಸದ ದಾಖಲೆ ಮತ್ತು ಪಾವತಿ ವಿವರವನ್ನು ಉಳಿಸಲಾಗಿದೆ.',
      confirmCheckbox: 'ಈ ಕೆಲಸದ ಗಂಟೆಗಳು ಮತ್ತು ಒಪ್ಪಿದ ಕೂಲಿ ವಿವರಗಳು ಸರಿಯಾಗಿವೆ ಎಂದು ದೃಢೀಕರಿಸುತ್ತೇನೆ.',
      confirmSaveBtn: 'ದೃಢೀಕರಿಸಿ ಮತ್ತು ಉಳಿಸಿ',
      resetBtn: 'ತೆರವುಗೊಳಿಸಿ',
      savedSuccess: 'ಕೆಲಸದ ದಾಖಲೆ ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸಲಾಗಿದೆ.',
      validationError: 'ದಯವಿಟ್ಟು ಮಾಲೀಕರ ಹೆಸರು, ಕೆಲಸದ ವಿಧ, ದಿನಾಂಕ, ದಿನಗಳು (>0), ಗಂಟೆ (>0) ಮತ್ತು ಕೂಲಿ (>0) ನಮೂದಿಸಿ.',
      statusReady: 'ಸಿದ್ಧವಾಗಿದೆ',
      statusRecording: 'ಆಲಿಸುತ್ತಿದೆ',
      statusPaused: 'ವಿರಾಮದಲ್ಲಿದೆ',
      statusProcessing: 'ಪ್ರಕ್ರಿಯೆ ನಡೆಯುತ್ತಿದೆ',
      statusCompleted: 'ವಿವರ ಪೂರ್ಣಗೊಂಡಿದೆ',
      statusNeedsCorrection: 'ತಿದ್ದುಪಡಿ ಅಗತ್ಯ',
      statusError: 'ದೋಷ',
      pauseRecordingBtn: 'ವಿರಾಮ',
      resumeRecordingBtn: 'ಮುಂದುವರಿಸಿ',
      cancelRecordingBtn: 'ರದ್ದುಮಾಡಿ',
      retryRecordingBtn: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
      stopAndProcessBtn: 'ನಿಲ್ಲಿಸಿ ಮತ್ತು ಪಡೆಯಿರಿ',
      selectLanguageLabel: 'ಮಾತನಾಡುವ ಭಾಷೆ',
      workerNameLabel: 'ಕಾರ್ಮಿಕರ ಹೆಸರು (ಐಚ್ಛಿಕ)',
      hourlyWageLabel: 'ಗಂಟೆಯ ಕೂಲಿ (₹ / ಗಂಟೆಗೆ, ಐಚ್ಛಿಕ)',
      hoursInputModePerDay: 'ದಿನಕ್ಕೆ ಗಂಟೆಗಳು',
      hoursInputModeTotal: 'ಒಟ್ಟು ಗಂಟೆಗಳು',
      totalWageExplicitLabel: 'ಹೇಳಿದ ಒಟ್ಟು ಕೂಲಿ (₹)',
      extractedPaymentsTitle: 'ಗುರುತಿಸಿದ ಪಾವತಿಗಳು',
      clarificationTitle: 'ಉಳಿಸುವ ಮೊದಲು ಸಣ್ಣ ಪ್ರಶ್ನೆಗಳು',
      confirmationCardTitle: 'ಧ್ವನಿ ದೃಢೀಕರಣ ಸಾರಾಂಶ',
      editDetailsBtn: 'ತಿದ್ದುಪಡಿ ಮಾಡಿ',
      cancelConfirmBtn: 'ರದ್ದುಮಾಡಿ',
      duplicateRecordError: 'ಇದೇ ಮಾಲೀಕರು, ಕೆಲಸ ಮತ್ತು ದಿನಾಂಕದ ದಾಖಲೆ ಈಗಾಗಲೇ ಇದೆ.',
      postSaveSummaryTitle: 'ಉಳಿಸಿದ ಮತ್ತು ಲೆಕ್ಕಹಾಕಿದ ವಿವರ',
      aiExtractedBadge: 'AI ವಿಶ್ಲೇಷಣೆ',
      fallbackExtractedBadge: 'ಸ್ಥಳೀಯ ಪರ್ಯಾಯ ವಿಶ್ಲೇಷಣೆ (Local fallback extraction)',
      fallbackNoticeTitle: 'ಸ್ಥಳೀಯ ಪರ್ಯಾಯ ವಿಶ್ಲೇಷಣೆ ಬಳಸಲಾಗಿದೆ',
      retryAiExtractBtn: 'ಮತ್ತೆ AI ಪ್ರಯತ್ನಿಸಿ',
      manualEditAlternativeBtn: 'ಕೈಯಾರೆ ಪರಿಶೀಲಿಸಿ / ತಿದ್ದಿ',
      editTranscriptHint: 'ಮತ್ತೆ ವಿವರ ಪಡೆಯುವ ಮೊದಲು ಮೇಲಿನ ಪಠ್ಯವನ್ನು ನೀವು ತಿದ್ದುಪಡಿ ಮಾಡಬಹುದು.',
    },
    calculator: {
      title: 'ಕೂಲಿ ಲೆಕ್ಕಾಚಾರ ಮತ್ತು ವ್ಯತ್ಯಾಸ ಪರಿಶೀಲನೆ',
      subtitle: 'ಕೆಲಸದ ದಿನಗಳು ಮತ್ತು ಗಂಟೆಗಳ ಆಧಾರದಲ್ಲಿ ಬರಬೇಕಾದ ಕೂಲಿ ಹಾಗೂ ಬಂದ ಹಣವನ್ನು ಹೋಲಿಸಿ.',
      modeManual: 'ಕೈಯಾರೆ ಲೆಕ್ಕ',
      modeFromRecords: 'ಉಳಿಸಿದ ದಾಖಲೆಗಳಿಂದ',
      selectEmployerLabel: 'ಮಾಲೀಕರನ್ನು ಆಯ್ಕೆಮಾಡಿ',
      allEmployersOption: 'ಎಲ್ಲಾ ಮಾಲೀಕರು',
      workingDaysLabel: 'ಕೆಲಸದ ದಿನಗಳು',
      hoursPerDayLabel: 'ದಿನಕ್ಕೆ ಸರಾಸರಿ ಗಂಟೆಗಳು',
      standardDayLabel: 'ಸಾಮಾನ್ಯ ಕೆಲಸದ ದಿನ (ಗಂಟೆ)',
      agreedWageLabel: 'ಒಪ್ಪಿದ ದಿನದ ಕೂಲಿ (₹)',
      overtimeRateLabel: 'ಓವರ್‌ಟೈಮ್ ದರ',
      overtimeNormal: '1x (ಸಾಮಾನ್ಯ)',
      overtime15: '1.5x',
      overtime2x: '2x (ಕಾನೂನುಬದ್ಧ ಓವರ್‌ಟೈಮ್)',
      paymentsReceivedLabel: 'ಪಡೆದ ಒಟ್ಟು ಹಣ (₹)',
      regularWagesLabel: 'ಸಾಮಾನ್ಯ ಕೂಲಿ',
      overtimeWagesLabel: 'ಓವರ್‌ಟೈಮ್ ಕೂಲಿ',
      totalExpectedLabel: 'ಒಟ್ಟು ನಿರೀಕ್ಷಿತ ಕೂಲಿ',
      actualPaidLabel: 'ಪಡೆದ ಹಣ',
      balanceTitle: 'ಕೂಲಿ ಹೋಲಿಕೆ ಫಲಿತಾಂಶ',
      statusUnderpaid: 'ಕಡಿಮೆ ಪಾವತಿ / ನಿಮಗೆ ಬರಬೇಕಾದ ಬಾಕಿ',
      statusSettled: 'ಕೂಲಿ ಪೂರ್ಣವಾಗಿ ಸಂದಾಯವಾಗಿದೆ',
      statusOverpaid: 'ಮುಂಗಡ / ಹೆಚ್ಚುವರಿ ಪಾವತಿ',
      formulaNote: 'ಗಂಟೆಯ ದರ = ಒಪ್ಪಿದ ದಿನದ ಕೂಲಿ ÷ ಸಾಮಾನ್ಯ ದಿನದ ಗಂಟೆಗಳು.',
    },
    payments: {
      title: 'ಪಾವತಿ ಟ್ರ್ಯಾಕರ್',
      subtitle: 'ಮುಂಗಡ ಹಣ, ಭಾಗಶಃ ಪಾವತಿ ಮತ್ತು ಪೂರ್ಣ ಕೂಲಿ ಪಾವತಿಗಳನ್ನು ದಾಖಲಿಸಿ.',
      addTitle: 'ಪಡೆದ ಪಾವತಿಯನ್ನು ದಾಖಲಿಸಿ',
      employerLabel: 'ಮಾಲೀಕರು / ಮೇಸ್ತ್ರಿ ಹೆಸರು',
      employerPlaceholder: 'ಹೆಸರು ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ',
      amountLabel: 'ಪಡೆದ ಮೊತ್ತ (₹)',
      dateLabel: 'ಪಾವತಿ ದಿನಾಂಕ',
      typeLabel: 'ಪಾವತಿ ವಿಧ',
      typeAdvance: 'ಮುಂಗಡ (Advance)',
      typePartial: 'ಭಾಗಶಃ ಪಾವತಿ (Partial)',
      typeFull: 'ಪೂರ್ಣ ಪಾವತಿ (Full)',
      notesLabel: 'ಟಿಪ್ಪಣಿ (ಐಚ್ಛಿಕ)',
      savePaymentBtn: 'ಪಾವತಿ ಉಳಿಸಿ',
      ledgerTitle: 'ಮಾಲೀಕರ ವಾರು ಬಾಕಿ ಪಟ್ಟಿ',
      transactionsTitle: 'ಪಾವತಿ ಇತಿಹಾಸ',
      noPayments: 'ಇನ್ನೂ ಯಾವುದೇ ಪಾವತಿ ದಾಖಲಾಗಿಲ್ಲ.',
      expectedCol: 'ನಿರೀಕ್ಷಿತ',
      paidCol: 'ಪಾವತಿ',
      advanceCol: 'ಮುಂಗಡ',
      outstandingCol: 'ಬಾಕಿ',
      deleteConfirm: 'ಈ ಪಾವತಿ ದಾಖಲೆಯನ್ನು ಅಳಿಸಬೇಕೇ?',
      duplicateError: 'ಈ ಮಾಲೀಕರು, ದಿನಾಂಕ ಮತ್ತು ಮೊತ್ತಕ್ಕೆ ಇದೇ ರೀತಿಯ ಪಾವತಿ ಈಗಾಗಲೇ ದಾಖಲಾಗಿದೆ.',
      totalExpectedLabel: 'ಒಟ್ಟು ಗಳಿಕೆ',
      totalReceivedLabel: 'ಪಡೆದ ಹಣ',
      totalOutstandingLabel: 'ಬಾಕಿ ಮೊತ್ತ',
    },
    history: {
      title: 'ಕೆಲಸದ ಇತಿಹಾಸ',
      subtitle: 'ನಿಮ್ಮ ಎಲ್ಲಾ ಕೆಲಸದ ದಿನಗಳು, ಗಂಟೆಗಳು, ಕೂಲಿ ಮತ್ತು ಪಾವತಿ ಸ್ಥಿತಿಯನ್ನು ನೋಡಿ.',
      searchPlaceholder: 'ಮಾಲೀಕರು ಅಥವಾ ಕೆಲಸ ಹುಡುಕಿ...',
      filterAll: 'ಎಲ್ಲಾ',
      filterUnpaid: 'ಪಾವತಿಯಾಗಿಲ್ಲ',
      filterPartial: 'ಭಾಗಶಃ',
      filterPaid: 'ಪಾವತಿಯಾಗಿದೆ',
      exportCsvBtn: 'CSV ಡೌನ್‌ಲೋಡ್',
      noRecords: 'ಯಾವುದೇ ದಾಖಲೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.',
      editBtn: 'ತಿದ್ದುಪಡಿ',
      deleteBtn: 'ಅಳಿಸಿ',
      saveEditBtn: 'ಬದಲಾವಣೆ ಉಳಿಸಿ',
      cancelBtn: 'ರದ್ದುಮಾಡಿ',
      confirmDeleteTitle: 'ದಾಖಲೆಯನ್ನು ಅಳಿಸಬೇಕೇ?',
      confirmDeleteDesc: 'ಈ ಕೆಲಸದ ದಾಖಲೆ ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಲ್ಪಡುತ್ತದೆ.',
      statusPaid: 'ಪಾವತಿಯಾಗಿದೆ',
      statusPartial: 'ಭಾಗಶಃ',
      statusUnpaid: 'ಬಾಕಿ ಇದೆ',
      demoTag: 'ಮಾದರಿ ಡೇಟಾ',
    },
    rights: {
      title: 'ಕೆಲಸದ ಸ್ಥಳದ ಹಕ್ಕುಗಳ ಸಹಾಯಕ',
      subtitle: 'ಭಾರತೀಯ ಕಾರ್ಮಿಕ ಹಕ್ಕುಗಳ ಸರಳ ಮಾಹಿತಿ ಕನ್ನಡದಲ್ಲಿ.',
      disclaimerTitle: 'ಸಾಮಾನ್ಯ ಮಾಹಿತಿ — ಅಧಿಕೃತ ಕಾನೂನು ಸಲಹೆಯಲ್ಲ',
      disclaimerBody:
        'ಇದು ಕಾರ್ಮಿಕ ಕಾನೂನುಗಳ ಸಾಮಾನ್ಯ ಅರಿವು ಮಾತ್ರ. ನಿಮ್ಮ ನಿರ್ದಿಷ್ಟ ಪ್ರಕರಣಕ್ಕೆ ಕಾನೂನು ಸಲಹೆಗಾಗಿ ಕಾರ್ಮಿಕ ಅಧಿಕಾರಿ ಅಥವಾ NALSA ಉಚಿತ ಕಾನೂನು ಸಹಾಯ (15100) ಸಂಪರ್ಕಿಸಿ.',
      listenBtn: 'ಕೇಳಿ',
      stopListenBtn: 'ನಿಲ್ಲಿಸಿ',
      askTitle: 'ನಿಮ್ಮ ಹಕ್ಕುಗಳ ಬಗ್ಗೆ ಪ್ರಶ್ನೆ ಕೇಳಿ',
      askPlaceholder: 'ಬಾಕಿ ಕೂಲಿ, ಓವರ್‌ಟೈಮ್, ಸುರಕ್ಷತೆ ಅಥವಾ ಇ-ಶ್ರಮ್ ಬಗ್ಗೆ ಕೇಳಿ...',
      askVoiceBtn: 'ಮಾತನಾಡಿ ಕೇಳಿ',
      askSubmitBtn: 'ಸರಳ ವಿವರಣೆ ಪಡೆಯಿರಿ',
      askingStatus: 'ಕನ್ನಡದಲ್ಲಿ ವಿವರಣೆ ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ...',
      answerLabel: 'ಹಕ್ಕುಗಳ ಮಾಹಿತಿ',
      helplinesTitle: 'ಅಧಿಕೃತ ಕಾರ್ಮಿಕ ಸಹಾಯವಾಣಿಗಳು (ಭಾರತ)',
    },
    receipt: {
      buttonLabel: 'ರಸೀದಿ',
      title: 'ಡಿಜಿಟಲ್ ಕೂಲಿ ರಸೀದಿ',
      subtitle: 'ನಿಮ್ಮ ಉಳಿಸಿದ ಕೆಲಸ ಮತ್ತು ಪಾವತಿ ದಾಖಲೆಗಳಿಂದ ಸಿದ್ಧಪಡಿಸಿದ ರಸೀದಿ.',
      receiptNoLabel: 'ರಸೀದಿ ಸಂಖ್ಯೆ',
      issueDateLabel: 'ದಿನಾಂಕ',
      workerNameLabel: 'ಕಾರ್ಮಿಕರ ಹೆಸರು',
      workerNamePlaceholder: 'ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರು ಬರೆಯಿರಿ (PDF ಗಾಗಿ ಅಗತ್ಯ)',
      workerNameRequiredError: 'ರಸೀದಿ ಡೌನ್‌ಲೋಡ್ ಅಥವಾ ಹಂಚಿಕೊಳ್ಳುವ ಮೊದಲು ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.',
      saveWorkerNameBtn: 'ಹೆಸರು ಉಳಿಸಿ',
      employerLabel: 'ಮಾಲೀಕರು / ಮೇಸ್ತ್ರಿ',
      workDetailsHeading: 'ಕೆಲಸದ ದಾಖಲೆ ವಿವರಗಳು',
      workTypeLabel: 'ಕೆಲಸದ ವಿಧ',
      workDateLabel: 'ಕೆಲಸದ ದಿನಾಂಕ',
      workDatesRangeLabel: 'ಕೆಲಸದ ದಿನಾಂಕಗಳ ಅವಧಿ',
      workingDaysHoursLabel: 'ದಿನಗಳು ಮತ್ತು ಗಂಟೆಗಳು',
      hoursWorkedLabel: 'ಕೆಲಸದ ಗಂಟೆಗಳು',
      agreedDailyWageLabel: 'ಒಪ್ಪಿದ ದಿನದ ಕೂಲಿ (8 ಗಂಟೆ)',
      recordExpectedLabel: 'ಈ ದಾಖಲೆಯ ನಿರೀಕ್ಷಿತ ಕೂಲಿ',
      recordStatusLabel: 'ಪಾವತಿ ಸ್ಥಿತಿ',
      wageSummaryHeading: 'ಕೂಲಿ ಮತ್ತು ಪಾವತಿ ಖಾತೆ ಸಾರಾಂಶ',
      wageSummaryScopeNote: 'ಈ ಮಾಲೀಕರೊಂದಿಗೆ ಉಳಿಸಿದ ಎಲ್ಲಾ ದಾಖಲೆಗಳ ಒಟ್ಟು ಮೊತ್ತ',
      employerTotalsHoursDaysLabel: 'ಒಟ್ಟು ದಿನಗಳು ಮತ್ತು ಗಂಟೆಗಳು',
      totalExpectedWagesLabel: 'ಒಟ್ಟು ನಿರೀಕ್ಷಿತ ಕೂಲಿ',
      advancesReceivedLabel: 'ಪಡೆದ ಮುಂಗಡ ಹಣ',
      additionalPaymentsLabel: 'ಹೆಚ್ಚುವರಿ ಪಾವತಿಗಳು',
      outstandingBalanceLabel: 'ಬಾಕಿ ಮೊತ್ತ',
      excessAdvanceLabel: 'ಹೆಚ್ಚುವರಿ ಮುಂಗಡ',
      downloadPdfBtn: 'PDF ಡೌನ್‌ಲೋಡ್',
      generatingPdfText: 'PDF ಸಿದ್ಧವಾಗುತ್ತಿದೆ...',
      shareReceiptBtn: 'ರಸೀದಿ ಹಂಚಿಕೊಳ್ಳಿ',
      copyTextBtn: 'ಪಠ್ಯ ನಕಲಿಸಿ',
      copiedTextSuccess: 'ರಸೀದಿ ವಿವರಗಳು ಕಾಪಿ ಆಗಿವೆ.',
      closeBtn: 'ಮುಚ್ಚಿ',
      footerNote: 'ಶ್ರಮಸಾಥಿ ಉಳಿಸಿದ ದಾಖಲೆಗಳಿಂದ ಸಿದ್ಧಪಡಿಸಲಾಗಿದೆ — ಇದು ಕಾನೂನುಬದ್ಧವಾಗಿ ದೃಢೀಕರಿಸಿದ ದಾಖಲೆಯಲ್ಲ. ಕರೆನ್ಸಿ: ₹.',
      demoNotice: 'ಮಾದರಿ (Demo) ದಾಖಲೆ — ಪರಿಶೀಲನೆಗೆ ಮಾತ್ರ',
    },
    sync: {
      onlineSynced: 'ಆನ್‌ಲೈನ್ · ಸಿಂಕ್ ಆಗಿದೆ',
      offlineMode: 'ಆಫ್‌ಲೈನ್ · ಫೋನ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗುತ್ತಿದೆ',
      pendingLabel: 'ಸಿಂಕ್ ಬಾಕಿ',
      syncingLabel: 'ಸಿಂಕ್ ಆಗುತ್ತಿದೆ...',
      syncNowBtn: 'ಈಗ ಸಿಂಕ್ ಮಾಡಿ',
      savedOfflineNote: 'ಇದು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ. ಇಂಟರ್ನೆಟ್ ಬಂದಾಗ ತಾನಾಗಿಯೇ ಸಿಂಕ್ ಆಗುತ್ತದೆ.',
      offlineAiNote: 'ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕವಿಲ್ಲ. ಧ್ವನಿ AI ಗಾಗಿ ಇಂಟರ್ನೆಟ್ ಬೇಕು, ಅಥವಾ ಕೆಳಗೆ ಕೈಯಾರೆ ಬರೆದು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಉಳಿಸಿ.',
    },
    analytics: {
      title: 'ಗಳಿಕೆಯ ವಿಶ್ಲೇಷಣೆ',
      subtitle: 'ನಿಮ್ಮ ಉಳಿಸಿದ ಕೆಲಸದ ದಾಖಲೆಗಳು ಮತ್ತು ಪಾವತಿಗಳಿಂದ ಲೆಕ್ಕ ಹಾಕಲಾಗಿದೆ.',
      weeklyTab: 'ವಾರದ',
      monthlyTab: 'ತಿಂಗಳ',
      hoursLabel: 'ಕೆಲಸದ ಗಂಟೆಗಳು',
      expectedLabel: 'ನಿರೀಕ್ಷಿತ ಗಳಿಕೆ',
      receivedLabel: 'ಪಡೆದ ಪಾವತಿ',
      outstandingLabel: 'ಬಾಕಿ ಕೂಲಿ',
      emptyState: 'ವಾರದ ಮತ್ತು ತಿಂಗಳ ಚಾರ್ಟ್ ನೋಡಲು ಕೆಲಸದ ದಾಖಲೆಗಳನ್ನು ಉಳಿಸಿ.',
      periodCol: 'ಅವಧಿ',
    },
    resources: {
      sectionTitle: 'ಅಧಿಕೃತ ಕಾರ್ಮಿಕ ಇಲಾಖೆ ಪೋರ್ಟಲ್‌ಗಳು ಮತ್ತು ದೂರು ಮಾರ್ಗಗಳು',
      sectionSubtitle: 'ಕೂಲಿ ದೂರುಗಳು, ಇ-ಶ್ರಮ್ ಕಲ್ಯಾಣ ಮತ್ತು ಉಚಿತ ಕಾನೂನು ನೆರವಿಗಾಗಿ ಅಧಿಕೃತ ಸರ್ಕಾರಿ ತಾಣಗಳು.',
      visitPortalBtn: 'ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ',
      stepsLabel: 'ಬಳಸುವ ವಿಧಾನ:',
    },
    privacy: {
      buttonLabel: 'ಗೌಪ್ಯತೆ ಮತ್ತು ಡೇಟಾ',
      hideAmountsBtn: 'ಹಣ ಮರೆಮಾಡಿ',
      showAmountsBtn: 'ಹಣ ತೋರಿಸಿ',
      modalTitle: 'ಡೇಟಾ ಸುರಕ್ಷತೆ ಮತ್ತು ಗೌಪ್ಯತೆ ನಿಯಂತ್ರಣ',
      noticeHeading: 'ಗೌಪ್ಯತೆ ಸೂಚನೆ',
      noticePoints: [
        'ನಿಮ್ಮ ಕೆಲಸದ ದಾಖಲೆಗಳು, ಪಾವತಿ ವಿವರಗಳು ಮತ್ತು ಹೆಸರು ನಿಮ್ಮ ಖಾತೆಯಲ್ಲಿ ಮಾತ್ರ ಸುರಕ್ಷಿತವಾಗಿರುತ್ತವೆ.',
        'ಶ್ರಮಸಾಥಿ ನಿಮ್ಮ ಮಾಹಿತಿಯನ್ನು ಯಾರಿಗೂ ಮಾರುವುದಿಲ್ಲ ಮತ್ತು ಜಾಹೀರಾತು ಟ್ರ್ಯಾಕರ್‌ಗಳನ್ನು ಬಳಸುವುದಿಲ್ಲ.',
        'PDF ಕೂಲಿ ರಸೀದಿಯನ್ನು ಹಂಚಿಕೊಳ್ಳುವ ಮೊದಲು ವಿವರಗಳನ್ನು ಒಮ್ಮೆ ಪರಿಶೀಲಿಸಿ.',
      ],
      exportHeading: 'ನಿಮ್ಮ ಡೇಟಾ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
      exportJsonBtn: 'ಪೂರ್ಣ ಬ್ಯಾಕಪ್ (JSON)',
      exportCsvBtn: 'ಕೆಲಸದ ಇತಿಹಾಸ (CSV)',
      deleteHeading: 'ಎಲ್ಲಾ ಡೇಟಾ ಅಳಿಸಿ',
      deleteWarning: 'ಈ ಸಾಧನ ಮತ್ತು ಸರ್ವರ್‌ನಿಂದ ನಿಮ್ಮ ಎಲ್ಲಾ ದಾಖಲೆಗಳು, ಪಾವತಿಗಳು ಮತ್ತು ಹೆಸರನ್ನು ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಿ.',
      deleteBtn: 'ನನ್ನ ಎಲ್ಲಾ ಡೇಟಾ ಅಳಿಸಿ',
      confirmDeletePrompt: 'ಖಚಿತವೇ? ಎಲ್ಲಾ ಉಳಿಸಿದ ದಾಖಲೆಗಳು ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಲ್ಪಡುತ್ತವೆ.',
      confirmDeleteBtn: 'ಹೌದು, ಎಲ್ಲವನ್ನೂ ಅಳಿಸಿ',
      cancelBtn: 'ರದ್ದುಮಾಡಿ',
      deletedSuccess: 'ಎಲ್ಲಾ ಕೆಲಸದ ದಾಖಲೆಗಳು, ಪಾವತಿಗಳು ಮತ್ತು ವೈಯಕ್ತಿಕ ವಿವರಗಳನ್ನು ಅಳಿಸಲಾಗಿದೆ.',
    },
    auth: {
      screenTitle: 'ಕಾರ್ಮಿಕ ಖಾತೆ ಲಾಗಿನ್',
      screenSubtitle:
        'ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯೊಂದಿಗೆ ನಿಮ್ಮ ಕೆಲಸದ ಡೈರಿ, ಕೂಲಿ ಲೆಕ್ಕ ಮತ್ತು ಪಾವತಿ ಇತಿಹಾಸವನ್ನು ಸುರಕ್ಷಿತವಾಗಿಡಿ.',
      loginTab: 'ಲಾಗಿನ್',
      registerTab: 'ಹೊಸ ನೋಂದಣಿ',
      workerNameLabel: 'ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರು',
      workerNamePlaceholder: 'ಉದಾ. ರಾಜು ಕುಮಾರ್',
      mobileLabel: '10-ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
      mobilePlaceholder: '9876543210',
      pinLabel: 'ರಹಸ್ಯ ಪಿನ್ / ಪಾಸ್‌ವರ್ಡ್ (4+ ಅಕ್ಷರ)',
      pinPlaceholder: 'ಪಿನ್ ನಮೂದಿಸಿ',
      confirmPinLabel: 'ಪಿನ್ ಖಚಿತಪಡಿಸಿ',
      confirmPinPlaceholder: 'ಮತ್ತೊಮ್ಮೆ ಪಿನ್ ನಮೂದಿಸಿ',
      showPinBtn: 'ತೋರಿಸಿ',
      hidePinBtn: 'ಮರೆಮಾಡಿ',
      loginBtn: 'ನನ್ನ ಡೈರಿಗೆ ಲಾಗಿನ್ ಆಗಿ',
      registerBtn: 'ಖಾಸಗಿ ಖಾತೆ ರಚಿಸಿ',
      loggingInText: 'ಲಾಗಿನ್ ಆಗುತ್ತಿದೆ...',
      registeringText: 'ಖಾತೆ ರಚಿಸಲಾಗುತ್ತಿದೆ...',
      logoutBtn: 'ಲಾಗೌಟ್',
      signedInAs: 'ಕಾರ್ಮಿಕರು',
      otpNoticeTitle: 'ಮೊಬೈಲ್ SMS OTP ಸಿದ್ಧವಾಗಿಲ್ಲ',
      otpNoticeBody:
        'ನಿಜವಾದ SMS OTP ಪರಿಶೀಲನೆಗೆ Firebase Authentication (Phone Sign-In) ಅಗತ್ಯವಿದೆ. ಇಲ್ಲಿ ನಕಲಿ OTP ಬಳಸಲಾಗುವುದಿಲ್ಲ—ದಯವಿಟ್ಟು ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು ಪಿನ್ ಬಳಸಿ ಲಾಗಿನ್ ಆಗಿ ಅಥವಾ ಡೆಮೊ ಮೋಡ್ ಪ್ರಯತ್ನಿಸಿ.',
      demoButton: 'ಡೆಮೊ ಮೋಡ್ ನೋಡಿ (ಖಾತೆ ಬೇಡ)',
      demoSubtext:
        'ತಾತ್ಕಾಲಿಕ ಮಾದರಿ ದಾಖಲೆಗಳನ್ನು ಮಾತ್ರ ತೆರೆಯುತ್ತದೆ. ನಿಜವಾದ ಕಾರ್ಮಿಕರ ಮಾಹಿತಿ ಪ್ರತ್ಯೇಕವಾಗಿರುತ್ತದೆ.',
      demoActiveBadge: 'ಡೆಮೊ ಮೋಡ್',
      demoActiveBanner:
        'ಡೆಮೊ ಮೋಡ್ ಸಕ್ರಿಯವಾಗಿದೆ: ಇಲ್ಲಿನ ಬದಲಾವಣೆಗಳು ತಾತ್ಕಾಲಿಕ ಮಾತ್ರ ಮತ್ತು ಯಾವುದೇ ಖಾತೆಗೆ ಉಳಿಸಲಾಗುವುದಿಲ್ಲ.',
      signInFromDemoBtn: 'ಲಾಗಿನ್ / ನೋಂದಣಿ',
      sessionExpiredError: 'ನಿಮ್ಮ ಸೆಷನ್ ಮುಗಿದಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಲಾಗಿನ್ ಆಗಿ.',
      pinMismatchError: 'ಎರಡೂ ಪಿನ್‌ಗಳು ಒಂದೇ ಆಗಿಲ್ಲ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ.',
      mobileInvalidError: 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ 10-ಅಂಕಿಯ ಭಾರತೀಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.',
      pinShortError: 'ಕನಿಷ್ಠ 4 ಅಕ್ಷರಗಳ ಪಿನ್ ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ.',
      nameRequiredError: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.',
      accountNotFoundError:
        'ಈ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಗೆ ಯಾವುದೇ ಕಾರ್ಮಿಕ ಖಾತೆ ಕಂಡುಬಂದಿಲ್ಲ. ದಯವಿಟ್ಟು ಸಂಖ್ಯೆಯನ್ನು ಪರಿಶೀಲಿಸಿ ಅಥವಾ ಹೊಸ ಖಾತೆ ನೋಂದಾಯಿಸಿ.',
      incorrectPinError: 'ತಪ್ಪಾದ ಪಿನ್. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪಿನ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
      mobileAlreadyRegisteredError:
        'ಈ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಈಗಾಗಲೇ ನೋಂದಾಯಿತವಾಗಿದೆ. ದಯವಿಟ್ಟು ಲಾಗಿನ್ ಟ್ಯಾಬ್ ಮೂಲಕ ಸೈನ್ ಇನ್ ಆಗಿ.',
      isolationNote: 'ಪ್ರತಿ ಕಾರ್ಮಿಕರ ದಾಖಲೆಗಳು ಪ್ರತ್ಯೇಕವಾಗಿರುತ್ತವೆ; ಇತರರು ಅವುಗಳನ್ನು ನೋಡಲು ಸಾಧ್ಯವಿಲ್ಲ.',
    },
    errors: {
      micUnsupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ನೇರ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ. ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಆಡಿಯೋ ರೆಕಾರ್ಡ್ ಮಾಡಿ.',
      micDenied: 'ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಅನುಮತಿ ನೀಡಿ ಅಥವಾ ಕೈಯಾರೆ ನಮೂದಿಸಿ.',
      micNotFound: 'ಈ ಸಾಧನದಲ್ಲಿ ಮೈಕ್ರೋಫೋನ್ ಕಂಡುಬಂದಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೈಯಾರೆ ನಮೂದಿಸಿ.',
      micBusy: 'ಮೈಕ್ರೋಫೋನ್ ಬೇರೆ ಆಪ್‌ನಲ್ಲಿ ಬಳಕೆಯಲ್ಲಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',
      noSpeechDetected: 'ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮೈಕ್ ಹತ್ತಿರ ಮತ್ತೆ ಮಾತನಾಡಿ.',
      genericMicError: 'ಧ್ವನಿ ದಾಖಲಿಸುವಲ್ಲಿ ತೊಂದರೆಯಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
      networkError: 'ಸರ್ವರ್ ಸಂಪರ್ಕ ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    },
  },
  hi: {
    appTagline: 'आपकी आवाज़. आपका काम. आपके अधिकार.',
    nav: {
      dashboard: 'होम',
      diary: 'वॉइस डायरी',
      calculator: 'कैलकुलेटर',
      payments: 'भुगतान',
      history: 'इतिहास',
      rights: 'अधिकार',
      speakToLog: 'बोलकर लिखें',
    },
    languageLabel: 'भाषा',
    dashboard: {
      greetingPrefix: 'नमस्ते',
      welcomeTitle: 'अपनी आवाज़ से हर दिन के काम का हिसाब रखें',
      welcomeSubtitle:
        'मालिक का नाम, काम के घंटे और तय दिहाड़ी साफ दर्ज करें। एडवांस और बकाया पैसों का पूरा हिसाब पाएं।',
      speakButton: 'बोलकर काम दर्ज करें',
      quickLogManual: 'खुद लिखें',
      quickAddPayment: 'भुगतान लिखें',
      quickCalculate: 'मजदूरी गिनें',
      quickRights: 'अपने अधिकार जानें',
      kpiWorkingDays: 'कुल कार्य दिवस',
      kpiHours: 'कुल काम के घंटे',
      kpiExpected: 'अनुमानित मजदूरी',
      kpiReceived: 'मिला हुआ पैसा',
      kpiOutstanding: 'बकाया राशि',
      todaySummaryTitle: 'आज के काम का सारांश',
      todayRecordsCount: 'आज की एंट्री',
      noWorkToday: 'आज कोई काम दर्ज नहीं हुआ है। माइक दबाकर अपने काम के बारे में बोलें।',
      recentEntriesTitle: 'हाल के काम का रिकॉर्ड',
      viewAllHistory: 'पूरा इतिहास देखें',
      demoBanner: 'अभी सैंपल (Demo) डेटा दिखाया जा रहा है। आपके असली रिकॉर्ड अलग सुरक्षित रहेंगे।',
      loadDemoButton: 'सैंपल डेटा देखें',
      clearDemoButton: 'सैंपल डेटा हटाएं',
      emptyTitle: 'आपकी मजदूरी डायरी तैयार है',
      emptyDesc: 'अपनी भाषा में बोलकर काम दर्ज करें या देखने के लिए सैंपल रिकॉर्ड लोड करें।',
    },
    diary: {
      title: 'वॉइस मजदूरी डायरी',
      subtitle:
        'हिंदी, अंग्रेजी या मिली-जुली भाषा में बोलें। सेव करने से पहले सारी जानकारी जांचें और पक्की करें।',
      liveMicBtn: 'माइक दबाएं और बोलें',
      stopMicBtn: 'रोकें',
      noiseSafeBtn: 'शोर है? ऑडियो रिकॉर्ड करें',
      stopAudioBtn: 'रोकें और लिखें',
      analyzingText: 'आपकी बात समझी जा रही है...',
      trySampleBtn: 'सैंपल वाक्य से जांचें',
      sampleLabel: 'आप इस तरह बोल सकते हैं:',
      transcriptLabel: 'बोले गए शब्द / नोट',
      transcriptPlaceholder: 'ऊपर माइक से बोलें या यहाँ टाइप करें...',
      analyzeTextBtn: 'विवरण निकालें',
      reviewTitle: 'सेव करने से पहले जानकारी पक्की करें',
      reviewSubtitle:
        'नीचे दी गई जानकारी जांचें। हम कभी अपने मन से मजदूरी नहीं जोड़ते — छूटी हुई जानकारी खुद भरें।',
      listenSummaryBtn: 'सारांश सुनें',
      missingWarningTitle: 'कुछ जानकारी साफ सुनाई नहीं दी',
      missingWarningDesc: 'कृपया दोबारा बोलें या नीचे खाली बॉक्स भरें:',
      unclearWarning: 'आवाज़ साफ नहीं थी या शोर ज्यादा था। कृपया माइक के पास बोलें या खुद भरें।',
      employerLabel: 'ठेकेदार / मालिक का नाम',
      employerPlaceholder: 'जैसे: रमेश ठेकेदार',
      workTypeLabel: 'काम का प्रकार',
      workTypePlaceholder: 'जैसे: राजमिस्त्री, पेंटिंग, लोडिंग',
      dateLabel: 'काम की तारीख',
      workingDaysLabel: 'काम के दिन',
      hoursLabel: 'काम के घंटे',
      hoursPerDayLabel: 'प्रतिदिन काम के घंटे',
      wageLabel: 'तय दिहाड़ी (₹ / 8 घंटे)',
      advanceReceivedLabel: 'मिला एडवांस (₹, वैकल्पिक)',
      additionalPaymentLabel: 'मिला अन्य भुगतान (₹, वैकल्पिक)',
      notesLabel: 'अतिरिक्त नोट (वैकल्पिक)',
      notesPlaceholder: 'साइट का नाम या अन्य बात',
      calculatedExpectedLabel: 'अनुमानित मजदूरी',
      totalHoursHint: 'कुल घंटे',
      paymentsPreviewLabel: 'दर्ज होने वाला भुगतान',
      balancePreviewLabel: 'अनुमानित बकाया राशि',
      autoPaymentSavedNote: 'काम का रिकॉर्ड और भुगतान विवरण सेव हो गए।',
      confirmCheckbox: 'मैं पुष्टि करता/करती हूँ कि ये घंटे और तय दिहाड़ी सही हैं।',
      confirmSaveBtn: 'पुष्टि करें और सेव करें',
      resetBtn: 'साफ करें',
      savedSuccess: 'काम का रिकॉर्ड सफलतापूर्वक सेव हो गया।',
      validationError: 'कृपया मालिक का नाम, काम, तारीख, दिन (>0), घंटे (>0) और दिहाड़ी (>0) भरें।',
      statusReady: 'तैयार',
      statusRecording: 'सुन रहा है',
      statusPaused: 'रुका हुआ',
      statusProcessing: 'समझा जा रहा है',
      statusCompleted: 'विवरण तैयार है',
      statusNeedsCorrection: 'सुधार आवश्यक',
      statusError: 'त्रुटि',
      pauseRecordingBtn: 'रोकें',
      resumeRecordingBtn: 'जारी रखें',
      cancelRecordingBtn: 'रद्द करें',
      retryRecordingBtn: 'फिर बोलें',
      stopAndProcessBtn: 'रोकें और निकालें',
      selectLanguageLabel: 'बोलने की भाषा',
      workerNameLabel: 'कामगार का नाम (वैकल्पिक)',
      hourlyWageLabel: 'प्रति घंटा दर (₹ / घंटा, वैकल्पिक)',
      hoursInputModePerDay: 'प्रतिदिन घंटे',
      hoursInputModeTotal: 'कुल घंटे',
      totalWageExplicitLabel: 'बोली गई कुल मजदूरी (₹)',
      extractedPaymentsTitle: 'निकाले गए भुगतान',
      clarificationTitle: 'सेव करने से पहले छोटे सवाल',
      confirmationCardTitle: 'पुष्टि सारांश',
      editDetailsBtn: 'बदलें',
      cancelConfirmBtn: 'रद्द करें',
      duplicateRecordError: 'इसी मालिक, काम और तारीख का रिकॉर्ड पहले से सेव है।',
      postSaveSummaryTitle: 'सेव और हिसाब सारांश',
      aiExtractedBadge: 'AI द्वारा निकाला गया',
      fallbackExtractedBadge: 'स्थानीय विश्लेषण (Local fallback extraction)',
      fallbackNoticeTitle: 'स्थानीय विश्लेषण उपयोग किया गया',
      retryAiExtractBtn: 'फिर AI से प्रयास करें',
      manualEditAlternativeBtn: 'खुद जांचें और बदलें',
      editTranscriptHint: 'आप दोबारा निकालने से पहले ऊपर लिखे शब्दों को सुधार सकते हैं।',
    },
    calculator: {
      title: 'मजदूरी कैलकुलेटर और अंतर जांच',
      subtitle: 'तय दिहाड़ी और मिले हुए पैसों की तुलना करें और कम भुगतान तुरंत पकड़ें।',
      modeManual: 'मैनुअल हिसाब',
      modeFromRecords: 'सेव रिकॉर्ड से',
      selectEmployerLabel: 'मालिक चुनें',
      allEmployersOption: 'सभी मालिक',
      workingDaysLabel: 'काम के दिन',
      hoursPerDayLabel: 'प्रतिदिन औसत घंटे',
      standardDayLabel: 'सामान्य कार्यदिवस (घंटे)',
      agreedWageLabel: 'तय दिहाड़ी (₹)',
      overtimeRateLabel: 'ओवरटाइम दर',
      overtimeNormal: '1x (सामान्य)',
      overtime15: '1.5x',
      overtime2x: '2x (कानूनी ओवरटाइम)',
      paymentsReceivedLabel: 'कुल प्राप्त राशि (₹)',
      regularWagesLabel: 'सामान्य मजदूरी',
      overtimeWagesLabel: 'ओवरटाइम मजदूरी',
      totalExpectedLabel: 'कुल अनुमानित कमाई',
      actualPaidLabel: 'प्राप्त भुगतान',
      balanceTitle: 'मजदूरी मिलान परिणाम',
      statusUnderpaid: 'कम भुगतान / आपका बकाया',
      statusSettled: 'मजदूरी पूरा चुकता',
      statusOverpaid: 'एडवांस / अतिरिक्त भुगतान',
      formulaNote: 'प्रति घंटे की दर = तय दिहाड़ी ÷ सामान्य दिन के घंटे।',
    },
    payments: {
      title: 'पेमेंट ट्रैकर',
      subtitle: 'एडवांस, आंशिक और पूरे भुगतान को मालिक के हिसाब से दर्ज करें।',
      addTitle: 'मिला हुआ भुगतान लिखें',
      employerLabel: 'ठेकेदार / मालिक का नाम',
      employerPlaceholder: 'नाम चुनें या लिखें',
      amountLabel: 'मिली हुई राशि (₹)',
      dateLabel: 'भुगतान की तारीख',
      typeLabel: 'भुगतान का प्रकार',
      typeAdvance: 'एडवांस (पेशगी)',
      typePartial: 'आंशिक भुगतान',
      typeFull: 'पूरा भुगतान',
      notesLabel: 'नोट (वैकल्पिक)',
      savePaymentBtn: 'भुगतान सेव करें',
      ledgerTitle: 'मालिक के अनुसार बकाया खाता',
      transactionsTitle: 'भुगतान का इतिहास',
      noPayments: 'अभी कोई भुगतान दर्ज नहीं है।',
      expectedCol: 'अनुमानित',
      paidCol: 'मिला',
      advanceCol: 'एडवांस',
      outstandingCol: 'बकाया',
      deleteConfirm: 'क्या यह भुगतान हटाना है?',
      duplicateError: 'इस मालिक, तारीख और राशि का यही भुगतान पहले से दर्ज है।',
      totalExpectedLabel: 'कुल कमाई',
      totalReceivedLabel: 'मिला पैसा',
      totalOutstandingLabel: 'बकाया राशि',
    },
    history: {
      title: 'काम का इतिहास',
      subtitle: 'सेव किए गए सभी काम के दिन, घंटे, दिहाड़ी और भुगतान की स्थिति देखें।',
      searchPlaceholder: 'मालिक या काम खोजें...',
      filterAll: 'सभी',
      filterUnpaid: 'बकाया',
      filterPartial: 'आंशिक',
      filterPaid: 'चुकता',
      exportCsvBtn: 'CSV डाउनलोड',
      noRecords: 'कोई रिकॉर्ड नहीं मिला।',
      editBtn: 'बदलें',
      deleteBtn: 'हटाएं',
      saveEditBtn: 'बदलाव सेव करें',
      cancelBtn: 'रद्द करें',
      confirmDeleteTitle: 'रिकॉर्ड हटाएं?',
      confirmDeleteDesc: 'यह काम का रिकॉर्ड हमेशा के लिए हट जाएगा।',
      statusPaid: 'चुकता',
      statusPartial: 'आंशिक',
      statusUnpaid: 'बकाया',
      demoTag: 'डेमो डेटा',
    },
    rights: {
      title: 'कार्यस्थल अधिकार सहायक',
      subtitle: 'भारतीय श्रम अधिकारों की सरल जानकारी आपकी भाषा में।',
      disclaimerTitle: 'सामान्य जानकारी — प्रमाणित कानूनी सलाह नहीं',
      disclaimerBody:
        'यह जानकारी केवल सामान्य जागरूकता के लिए है। अपने मामले में पक्की कानूनी सलाह के लिए श्रम अधिकारी या NALSA मुफ्त कानूनी सहायता (15100) से संपर्क करें।',
      listenBtn: 'सुनें',
      stopListenBtn: 'ऑडियो रोकें',
      askTitle: 'अपने अधिकारों के बारे में पूछें',
      askPlaceholder: 'बकाया मजदूरी, ओवरटाइम, सुरक्षा या ई-श्रम के बारे में पूछें...',
      askVoiceBtn: 'बोलकर पूछें',
      askSubmitBtn: 'सरल जवाब पाएं',
      askingStatus: 'आपकी भाषा में जानकारी तैयार हो रही है...',
      answerLabel: 'अधिकार जानकारी',
      helplinesTitle: 'सरकारी श्रमिक हेल्पलाइन नंबर (भारत)',
    },
    receipt: {
      buttonLabel: 'रसीद',
      title: 'डिजिटल मजदूरी रसीद',
      subtitle: 'आपके सेव किए गए काम और भुगतान रिकॉर्ड से तैयार की गई रसीद।',
      receiptNoLabel: 'रसीद संख्या',
      issueDateLabel: 'जारी तारीख',
      workerNameLabel: 'श्रमिक का नाम',
      workerNamePlaceholder: 'अपना पूरा नाम लिखें (PDF के लिए जरूरी)',
      workerNameRequiredError: 'रसीद डाउनलोड या शेयर करने से पहले कृपया अपना नाम लिखें।',
      saveWorkerNameBtn: 'नाम सेव करें',
      employerLabel: 'ठेकेदार / मालिक',
      workDetailsHeading: 'काम का विवरण',
      workTypeLabel: 'काम का प्रकार',
      workDateLabel: 'काम की तारीख',
      workDatesRangeLabel: 'काम की तारीखें',
      workingDaysHoursLabel: 'दिन और घंटे (यह एंट्री)',
      hoursWorkedLabel: 'काम के घंटे',
      agreedDailyWageLabel: 'तय दिहाड़ी (8 घंटे)',
      recordExpectedLabel: 'इस एंट्री की अनुमानित मजदूरी',
      recordStatusLabel: 'भुगतान स्थिति',
      wageSummaryHeading: 'मजदूरी और भुगतान सारांश',
      wageSummaryScopeNote: 'इस मालिक के सभी सेव रिकॉर्ड का कुल हिसाब',
      employerTotalsHoursDaysLabel: 'कुल दिन और घंटे (मालिक)',
      totalExpectedWagesLabel: 'कुल अनुमानित मजदूरी',
      advancesReceivedLabel: 'मिला हुआ एडवांस',
      additionalPaymentsLabel: 'अन्य भुगतान',
      outstandingBalanceLabel: 'बकाया राशि',
      excessAdvanceLabel: 'अतिरिक्त एडवांस',
      downloadPdfBtn: 'PDF डाउनलोड करें',
      generatingPdfText: 'PDF बन रही है...',
      shareReceiptBtn: 'रसीद शेयर करें',
      copyTextBtn: 'टेक्स्ट कॉपी करें',
      copiedTextSuccess: 'रसीद की जानकारी कॉपी हो गई।',
      closeBtn: 'बंद करें',
      footerNote: 'श्रमसाथी में सेव रिकॉर्ड से तैयार — यह कानूनी रूप से सत्यापित दस्तावेज़ नहीं है। मुद्रा: भारतीय रुपये (₹)।',
      demoNotice: 'सैंपल (Demo) रिकॉर्ड — केवल देखने के लिए',
    },
    sync: {
      onlineSynced: 'ऑनलाइन · सिंक पूरा',
      offlineMode: 'ऑफलाइन · डिवाइस पर सेव हो रहा है',
      pendingLabel: 'सिंक बाकी',
      syncingLabel: 'सिंक हो रहा है...',
      syncNowBtn: 'अभी सिंक करें',
      savedOfflineNote: 'ऑफलाइन सेव हो गया। इंटरनेट आते ही अपने आप सिंक हो जाएगा।',
      offlineAiNote: 'इंटरनेट बंद है। वॉइस AI के लिए इंटरनेट चाहिए, या नीचे खुद भरकर ऑफलाइन सेव करें।',
    },
    analytics: {
      title: 'कमाई का विश्लेषण',
      subtitle: 'आपके सेव किए गए असली काम और भुगतान रिकॉर्ड से गणना।',
      weeklyTab: 'साप्ताहिक',
      monthlyTab: 'मासिक',
      hoursLabel: 'काम के घंटे',
      expectedLabel: 'अनुमानित कमाई',
      receivedLabel: 'मिला भुगतान',
      outstandingLabel: 'बकाया मजदूरी',
      emptyState: 'साप्ताहिक और मासिक चार्ट देखने के लिए काम के रिकॉर्ड सेव करें।',
      periodCol: 'अवधि',
    },
    resources: {
      sectionTitle: 'आधिकारिक श्रम विभाग संसाधन और शिकायत पोर्टल',
      sectionSubtitle: 'मजदूरी शिकायत, ई-श्रम योजना और मुफ्त कानूनी सहायता के लिए सत्यापित सरकारी पोर्टल।',
      visitPortalBtn: 'आधिकारिक पोर्टल खोलें',
      stepsLabel: 'उपयोग कैसे करें:',
    },
    privacy: {
      buttonLabel: 'डेटा व गोपनीयता',
      hideAmountsBtn: 'राशि छुपाएं',
      showAmountsBtn: 'राशि दिखाएं',
      modalTitle: 'डेटा सुरक्षा और गोपनीयता नियंत्रण',
      noticeHeading: 'गोपनीयता सूचना',
      noticePoints: [
        'आपके काम के रिकॉर्ड, भुगतान और नाम केवल आपके डिवाइस और ऐप स्टोरेज में सुरक्षित रहते हैं।',
        'श्रमसाथी आपकी निजी जानकारी किसी को नहीं बेचता और कोई विज्ञापन ट्रैकर नहीं चलाता।',
        'PDF रसीद शेयर करने से पहले उसमें लिखे विवरण की जांच जरूर करें।',
      ],
      exportHeading: 'अपना डेटा डाउनलोड करें',
      exportJsonBtn: 'पूरा बैकअप (JSON)',
      exportCsvBtn: 'काम का इतिहास (CSV)',
      deleteHeading: 'सारा डेटा हटाएं',
      deleteWarning: 'इस डिवाइस और सर्वर से अपने सभी काम के रिकॉर्ड, भुगतान और नाम हमेशा के लिए हटाएं।',
      deleteBtn: 'मेरा सारा डेटा हटाएं',
      confirmDeletePrompt: 'क्या आप पक्का हैं? सभी सेव रिकॉर्ड हमेशा के लिए हट जाएंगे।',
      confirmDeleteBtn: 'हाँ, सब कुछ हटाएं',
      cancelBtn: 'रद्द करें',
      deletedSuccess: 'सभी काम के रिकॉर्ड, भुगतान और निजी विवरण हटा दिए गए हैं।',
    },
    auth: {
      screenTitle: 'मज़दूर खाता लॉगिन',
      screenSubtitle:
        'अपने मोबाइल नंबर से अपनी काम की डायरी, दिहाड़ी हिसाब और भुगतान रिकॉर्ड सुरक्षित रखें।',
      loginTab: 'लॉगिन',
      registerTab: 'नया पंजीकरण',
      workerNameLabel: 'आपका पूरा नाम',
      workerNamePlaceholder: 'जैसे राजू कुमार',
      mobileLabel: '10 अंकों का मोबाइल नंबर',
      mobilePlaceholder: '9876543210',
      pinLabel: 'गुप्त पिन / पासवर्ड (4+ अंक)',
      pinPlaceholder: 'अपना पिन डालें',
      confirmPinLabel: 'पिन दोबारा डालें',
      confirmPinPlaceholder: 'पिन की पुष्टि करें',
      showPinBtn: 'दिखाएं',
      hidePinBtn: 'छुपाएं',
      loginBtn: 'मेरी डायरी खोलें',
      registerBtn: 'नया सुरक्षित खाता बनाएं',
      loggingInText: 'लॉगिन हो रहा है...',
      registeringText: 'खाता बन रहा है...',
      logoutBtn: 'लॉगआउट',
      signedInAs: 'कामगार',
      otpNoticeTitle: 'मोबाइल SMS OTP कॉन्फ़िगर नहीं है',
      otpNoticeBody:
        'असली SMS OTP सत्यापन के लिए Firebase Authentication (Phone Sign-In) सेटअप ज़रूरी है। यहाँ कोई नकली OTP नहीं दिखाया जाता—कृपया मोबाइल नंबर व पिन से लॉगिन करें या डेमो मोड देखें।',
      demoButton: 'डेमो मोड देखें (बिना खाते के)',
      demoSubtext:
        'केवल अस्थायी नमूना रिकॉर्ड दिखाता है। असली कामगारों का डेटा पूरी तरह अलग और सुरक्षित रहता है।',
      demoActiveBadge: 'डेमो मोड',
      demoActiveBanner:
        'डेमो मोड चालू है: यहाँ के बदलाव अस्थायी हैं और किसी असली खाते में नहीं जुड़ते।',
      signInFromDemoBtn: 'लॉगिन / पंजीकरण',
      sessionExpiredError: 'आपका सत्र समाप्त हो गया है। कृपया फिर से लॉगिन करें।',
      pinMismatchError: 'दोनों पिन मेल नहीं खाते। कृपया एक ही पिन डालें।',
      mobileInvalidError: 'कृपया सही 10 अंकों का भारतीय मोबाइल नंबर डालें।',
      pinShortError: 'कम से कम 4 अक्षरों या अंकों का पिन डालें।',
      nameRequiredError: 'कृपया अपना नाम लिखें।',
      accountNotFoundError:
        'इस मोबाइल नंबर से कोई मज़दूर खाता नहीं मिला। कृपया नंबर जाँचें या नया खाता पंजीकृत करें।',
      incorrectPinError: 'गलत पिन। कृपया अपना पिन जाँचकर फिर से प्रयास करें।',
      mobileAlreadyRegisteredError:
        'यह मोबाइल नंबर पहले से पंजीकृत है। कृपया लॉगिन टैब से साइन इन करें।',
      isolationNote: 'हर मज़दूर के रिकॉर्ड अलग सुरक्षित रहते हैं; कोई दूसरा उन्हें नहीं देख सकता।',
    },
    errors: {
      micUnsupported: 'इस ब्राउज़र में लाइव आवाज़ पहचान उपलब्ध नहीं है। नीचे टाइप करें या ऑडियो क्लिप रिकॉर्ड करें।',
      micDenied: 'माइक की अनुमति बंद है। कृपया ब्राउज़र में अनुमति दें या खुद टाइप करें।',
      micNotFound: 'इस डिवाइस पर माइक नहीं मिला। कृपया माइक जोड़ें या खुद टाइप करें।',
      micBusy: 'माइक किसी अन्य ऐप में व्यस्त है। कृपया बंद करके फिर प्रयास करें या खुद टाइप करें।',
      noSpeechDetected: 'साफ आवाज़ नहीं मिली। कृपया माइक के पास दोबारा बोलें।',
      genericMicError: 'आवाज़ सुनने में दिक्कत आई। कृपया दोबारा बोलें या टाइप करें।',
      networkError: 'सर्वर से संपर्क नहीं हो सका। कृपया फिर प्रयास करें।',
    },
  },
  ta: {
    appTagline: 'உங்கள் குரல். உங்கள் வேலை. உங்கள் உரிமைகள்.',
    nav: {
      dashboard: 'முகப்பு',
      diary: 'குரல் நாட்குறிப்பு',
      calculator: 'கணக்கிடு',
      payments: 'கட்டணங்கள்',
      history: 'வரலாறு',
      rights: 'உரிமைகள்',
      speakToLog: 'பேசி பதிவு செய்',
    },
    languageLabel: 'மொழி',
    dashboard: {
      greetingPrefix: 'வணக்கம்',
      welcomeTitle: 'உங்கள் குரலால் ஒவ்வொரு நாள் வேலையையும் பதிவு செய்யுங்கள்',
      welcomeSubtitle:
        'முதலாளி பெயர், வேலை நேரம் மற்றும் பேசிய கூலியை தெளிவாகப் பதிவு செய்யுங்கள். நிலுவை தொகையை தவறவிடாதீர்கள்.',
      speakButton: 'பேசி வேலையைப் பதிவு செய்',
      quickLogManual: 'கையால் எழுது',
      quickAddPayment: 'பணம் பதிவு செய்',
      quickCalculate: 'கூலி கணக்கு',
      quickRights: 'உரிமைகள் அறி',
      kpiWorkingDays: 'மொத்த வேலை நாட்கள்',
      kpiHours: 'மொத்த வேலை நேரம்',
      kpiExpected: 'எதிர்பார்க்கும் கூலி',
      kpiReceived: 'பெற்ற தொகை',
      kpiOutstanding: 'நிலுவைத் தொகை',
      todaySummaryTitle: 'இன்றைய வேலை சுருக்கம்',
      todayRecordsCount: 'இன்றைய பதிவுகள்',
      noWorkToday: 'இன்று எந்த வேலையும் பதிவு செய்யப்படவில்லை. மைக் பட்டனை அழுத்திப் பேசுங்கள்.',
      recentEntriesTitle: 'சமீபத்திய வேலை பதிவுகள்',
      viewAllHistory: 'முழு வரலாற்றையும் பார்',
      demoBanner: 'மாதிரி (Demo) தரவு காட்டப்படுகிறது. நீங்கள் சேமிக்கும் உண்மை பதிவுகள் தனித்திருக்கும்.',
      loadDemoButton: 'மாதிரி தரவைப் பார்',
      clearDemoButton: 'மாதிரி தரவை நீக்கு',
      emptyTitle: 'உங்கள் கூலி நாட்குறிப்பு தயாராக உள்ளது',
      emptyDesc: 'உங்கள் மொழியில் பேசி வேலையைப் பதிவு செய்யுங்கள் அல்லது மாதிரி பதிவுகளைப் பாருங்கள்.',
    },
    diary: {
      title: 'குரல் கூலி நாட்குறிப்பு',
      subtitle:
        'தமிழ், ஆங்கிலம் அல்லது கலந்த மொழியில் பேசுங்கள். சேமிக்கும் முன் விவரங்களை சரிபார்த்து உறுதி செய்யுங்கள்.',
      liveMicBtn: 'மைக்கை அழுத்திப் பேசுங்கள்',
      stopMicBtn: 'நிறுத்து',
      noiseSafeBtn: 'சத்தம் உள்ளதா? ஆடியோ பதிவு செய்',
      stopAudioBtn: 'நிறுத்தி எழுது',
      analyzingText: 'உங்கள் பேச்சைப் புரிந்துகொள்கிறது...',
      trySampleBtn: 'மாதிரி வாக்கியத்தை முயற்சி செய்',
      sampleLabel: 'இப்படிப் பேசலாம்:',
      transcriptLabel: 'பேசிய வார்த்தைகள் / குறிப்பு',
      transcriptPlaceholder: 'மேலே மைக்கில் பேசுங்கள் அல்லது இங்கே தட்டச்சு செய்யுங்கள்...',
      analyzeTextBtn: 'விவரங்களை எடு',
      reviewTitle: 'சேமிக்கும் முன் வேலைப் பதிவை உறுதி செய்',
      reviewSubtitle:
        'கீழே உள்ள விவரங்களைச் சரிபார்க்கவும். நாங்கள் கூலியை ஊகிக்க மாட்டோம் — விடுபட்டதை நீங்களே நிரப்பவும்.',
      listenSummaryBtn: 'சுருக்கத்தைக் கேள்',
      missingWarningTitle: 'சில விவரங்கள் தெளிவாகக் கேட்கவில்லை',
      missingWarningDesc: 'மீண்டும் பேசவும் அல்லது விடுபட்ட விவரங்களைக் கீழே நிரப்பவும்:',
      unclearWarning: 'குரல் தெளிவாக இல்லை. மைக் அருகில் மீண்டும் பேசவும் அல்லது கையால் நிரப்பவும்.',
      employerLabel: 'முதலாளி / மேஸ்திரி பெயர்',
      employerPlaceholder: 'எ.கா. ரமேஷ் மேஸ்திரி',
      workTypeLabel: 'வேலை வகை',
      workTypePlaceholder: 'எ.கா. கொத்தனார், பெயிண்டிங்',
      dateLabel: 'வேலை தேதி',
      workingDaysLabel: 'வேலை நாட்கள்',
      hoursLabel: 'வேலை செய்த மணி நேரம்',
      hoursPerDayLabel: 'நாளொன்றுக்கு மணி நேரம்',
      wageLabel: 'பேசிய தினக்கூலி (₹ / 8 மணி)',
      advanceReceivedLabel: 'பெற்ற முன்பணம் (₹, விருப்பம்)',
      additionalPaymentLabel: 'பெற்ற கூடுதல் பணம் (₹, விருப்பம்)',
      notesLabel: 'குறிப்புகள் (விருப்பம்)',
      notesPlaceholder: 'இடம் அல்லது கூடுதல் தகவல்',
      calculatedExpectedLabel: 'கணக்கிட்ட எதிர்பார்க்கும் கூலி',
      totalHoursHint: 'மொத்த மணி',
      paymentsPreviewLabel: 'பதிவாகும் பண வரவுகள்',
      balancePreviewLabel: 'மதிப்பிடப்பட்ட பாக்கி',
      autoPaymentSavedNote: 'வேலைப் பதிவு மற்றும் பண விவரம் சேமிக்கப்பட்டது.',
      confirmCheckbox: 'இந்த வேலை நேரம் மற்றும் பேசிய கூலி விவரங்கள் சரியானவை என உறுதி செய்கிறேன்.',
      confirmSaveBtn: 'உறுதி செய்து சேமி',
      resetBtn: 'அழி',
      savedSuccess: 'வேலைப் பதிவு பாதுகாப்பாகச் சேமிக்கப்பட்டது.',
      validationError: 'முதலாளி, வேலை வகை, தேதி, நாட்கள் (>0), மணி நேரம் (>0), மற்றும் கூலி (>0) ஆகியவற்றை உள்ளிடவும்.',
      statusReady: 'தயார்',
      statusRecording: 'கேட்கிறது',
      statusPaused: 'இடைநிறுத்தப்பட்டது',
      statusProcessing: 'செயலாக்குகிறது',
      statusCompleted: 'பிரித்தெடுத்தல் முடிந்தது',
      statusNeedsCorrection: 'திருத்தம் தேவை',
      statusError: 'பிழை',
      pauseRecordingBtn: 'இடைநிறுத்து',
      resumeRecordingBtn: 'தொடர்',
      cancelRecordingBtn: 'ரத்து செய்',
      retryRecordingBtn: 'மீண்டும் முயற்சி செய்',
      stopAndProcessBtn: 'நிறுத்தி எடு',
      selectLanguageLabel: 'பேசும் மொழி',
      workerNameLabel: 'தொழிலாளர் பெயர் (விருப்பம்)',
      hourlyWageLabel: 'மணி நேரக் கூலி (₹ / மணி, விருப்பம்)',
      hoursInputModePerDay: 'நாளொன்றுக்கு மணி',
      hoursInputModeTotal: 'மொத்த மணி',
      totalWageExplicitLabel: 'சொன்ன மொத்த கூலி (₹)',
      extractedPaymentsTitle: 'கண்டறியப்பட்ட பண வரவுகள்',
      clarificationTitle: 'சேமிக்கும் முன் கேள்விகள்',
      confirmationCardTitle: 'உறுதிப்படுத்தல் சுருக்கம்',
      editDetailsBtn: 'திருத்து',
      cancelConfirmBtn: 'ரத்து செய்',
      duplicateRecordError: 'இதே முதலாளி, வேலை மற்றும் தேதிக்கான பதிவு ஏற்கனவே உள்ளது.',
      postSaveSummaryTitle: 'சேமித்த கணக்கு சுருக்கம்',
      aiExtractedBadge: 'AI பிரித்தெடுத்தது',
      fallbackExtractedBadge: 'உள்ளூர் மாற்று முறை (Local fallback extraction)',
      fallbackNoticeTitle: 'உள்ளூர் பகுப்பாய்வு பயன்படுத்தப்பட்டது',
      retryAiExtractBtn: 'AI மீண்டும் முயற்சி',
      manualEditAlternativeBtn: 'கையால் சரிபார்த்து திருத்து',
      editTranscriptHint: 'மீண்டும் பிரித்தெடுப்பதற்கு முன் மேலே உள்ள உரையைத் திருத்தலாம்.',
    },
    calculator: {
      title: 'கூலி கால்குலேட்டர் & வேறுபாடு சரிபார்ப்பு',
      subtitle: 'வேலை நாட்கள் மற்றும் நேரத்தின் அடிப்படையில் வரவேண்டிய கூலியைப் பெற்ற பணத்துடன் ஒப்பிடுங்கள்.',
      modeManual: 'கையால் கணக்கு',
      modeFromRecords: 'சேமித்த பதிவுகளிலிருந்து',
      selectEmployerLabel: 'முதலாளியைத் தேர்ந்தெடு',
      allEmployersOption: 'அனைத்து முதலாளிகளும்',
      workingDaysLabel: 'வேலை நாட்கள்',
      hoursPerDayLabel: 'நாளொன்றுக்கு சராசரி மணி',
      standardDayLabel: 'வழக்கமான வேலை நாள் (மணி)',
      agreedWageLabel: 'பேசிய தினக்கூலி (₹)',
      overtimeRateLabel: 'ஓவர்டைம் விகிதம்',
      overtimeNormal: '1x (சாதாரணம்)',
      overtime15: '1.5x',
      overtime2x: '2x (சட்டப்பூர்வ ஓவர்டைம்)',
      paymentsReceivedLabel: 'பெற்ற மொத்த தொகை (₹)',
      regularWagesLabel: 'வழக்கமான கூலி',
      overtimeWagesLabel: 'ஓவர்டைம் கூலி',
      totalExpectedLabel: 'மொத்த எதிர்பார்க்கும் வருமானம்',
      actualPaidLabel: 'பெற்ற தொகை',
      balanceTitle: 'கூலி ஒப்பீட்டு முடிவு',
      statusUnderpaid: 'குறைவான ஊதியம் / உங்களுக்கு வரவேண்டிய பாக்கி',
      statusSettled: 'கூலி முழுமையாகக் கொடுக்கப்பட்டது',
      statusOverpaid: 'முன்பணம் / கூடுதல் தொகை',
      formulaNote: 'மணி நேர விகிதம் = பேசிய தினக்கூலி ÷ வழக்கமான நாள் மணி.',
    },
    payments: {
      title: 'பணம் செலுத்தல் கண்காணிப்பு',
      subtitle: 'முன்பணம், பகுதி பணம் மற்றும் முழு கூலி வரவுகளைப் பதிவு செய்யுங்கள்.',
      addTitle: 'பெற்ற பணத்தைப் பதிவு செய்',
      employerLabel: 'முதலாளி / மேஸ்திரி பெயர்',
      employerPlaceholder: 'பெயரைத் தேர்ந்தெடு அல்லது எழுது',
      amountLabel: 'பெற்ற தொகை (₹)',
      dateLabel: 'பணம் பெற்ற தேதி',
      typeLabel: 'பணம் வகை',
      typeAdvance: 'முன்பணம் (Advance)',
      typePartial: 'பகுதி தொகை (Partial)',
      typeFull: 'முழு தொகை (Full)',
      notesLabel: 'குறிப்பு (விருப்பம்)',
      savePaymentBtn: 'பணத்தைச் சேமி',
      ledgerTitle: 'முதலாளி வாரியான பாக்கி கணக்கு',
      transactionsTitle: 'பண வரவு வரலாறு',
      noPayments: 'இதுவரை பணம் எதுவும் பதிவு செய்யப்படவில்லை.',
      expectedCol: 'எதிர்பார்ப்பு',
      paidCol: 'பெற்றது',
      advanceCol: 'முன்பணம்',
      outstandingCol: 'பாக்கி',
      deleteConfirm: 'இந்தப் பணப் பதிவை நீக்கவா?',
      duplicateError: 'இந்த முதலாளி, தேதி மற்றும் தொகைக்கு இதே போன்ற பதிவு ஏற்கனவே உள்ளது.',
      totalExpectedLabel: 'மொத்த வருமானம்',
      totalReceivedLabel: 'பெற்ற தொகை',
      totalOutstandingLabel: 'நிலுவைத் தொகை',
    },
    history: {
      title: 'வேலை வரலாறு',
      subtitle: 'சேமித்த வேலை நாட்கள், நேரம், கூலி மற்றும் பண நிலையைப் பாருங்கள்.',
      searchPlaceholder: 'முதலாளி அல்லது வேலையைத் தேடு...',
      filterAll: 'அனைத்தும்',
      filterUnpaid: 'வரவில்லை',
      filterPartial: 'பகுதி',
      filterPaid: 'முழுதும்',
      exportCsvBtn: 'CSV பதிவிறக்கு',
      noRecords: 'தேடலுக்கு ஏற்ற பதிவுகள் இல்லை.',
      editBtn: 'திருத்து',
      deleteBtn: 'நீக்கு',
      saveEditBtn: 'மாற்றங்களைச் சேமி',
      cancelBtn: 'ரத்து செய்',
      confirmDeleteTitle: 'வேலைப் பதிவை நீக்கவா?',
      confirmDeleteDesc: 'இந்தப் பதிவு நிரந்தரமாக நீக்கப்படும்.',
      statusPaid: 'முழுதும்',
      statusPartial: 'பகுதி',
      statusUnpaid: 'பாக்கி',
      demoTag: 'மாதிரி தரவு',
    },
    rights: {
      title: 'பணியிட உரிமைகள் உதவியாளர்',
      subtitle: 'இந்திய தொழிலாளர் பாதுகாப்பு குறித்த எளிய விளக்கம் உங்கள் மொழியில்.',
      disclaimerTitle: 'பொது தகவல் — அங்கீகரிக்கப்பட்ட சட்ட ஆலோசனை அல்ல',
      disclaimerBody:
        'இது பொதுவான விழிப்புணர்வு தகவல் மட்டுமே. உங்கள் வழக்கிற்கான சட்ட ஆலோசனைக்கு தொழிலாளர் நல அலுவலர் அல்லது NALSA இலவச சட்ட உதவி (15100) ஐ அணுகவும்.',
      listenBtn: 'கேள்',
      stopListenBtn: 'நிறுத்து',
      askTitle: 'உங்கள் உரிமைகள் குறித்து கேளுங்கள்',
      askPlaceholder: 'பாக்கி கூலி, ஓவர்டைம், பாதுகாப்பு அல்லது இ-ஷ்ரம் பற்றி கேளுங்கள்...',
      askVoiceBtn: 'பேசி கேள்',
      askSubmitBtn: 'எளிய விளக்கம் பெறு',
      askingStatus: 'உங்கள் மொழியில் விளக்கம் தயாராகிறது...',
      answerLabel: 'உரிமைகள் தகவல்',
      helplinesTitle: 'அதிகாரப்பூர்வ தொழிலாளர் உதவி எண்கள் (இந்தியா)',
    },
    receipt: {
      buttonLabel: 'ரசீது',
      title: 'டிஜிட்டல் கூலி ரசீது',
      subtitle: 'நீங்கள் சேமித்த வேலை மற்றும் பணப் பதிவுகளிலிருந்து உருவாக்கப்பட்ட ரசீது.',
      receiptNoLabel: 'ரசீது எண்',
      issueDateLabel: 'வழங்கிய தேதி',
      workerNameLabel: 'தொழிலாளர் பெயர்',
      workerNamePlaceholder: 'உங்கள் முழுப் பெயரை உள்ளிடவும் (PDF க்கு அவசியம்)',
      workerNameRequiredError: 'ரசீதைப் பதிவிறக்க அல்லது பகிர உங்கள் பெயரை உள்ளிடவும்.',
      saveWorkerNameBtn: 'பெயரைச் சேமி',
      employerLabel: 'முதலாளி / ஒப்பந்ததாரர்',
      workDetailsHeading: 'வேலைப் பதிவு விவரங்கள்',
      workTypeLabel: 'வேலை வகை',
      workDateLabel: 'வேலை தேதி',
      workDatesRangeLabel: 'வேலை செய்த தேதிகள்',
      workingDaysHoursLabel: 'நாட்கள் & மணி நேரம்',
      hoursWorkedLabel: 'வேலை செய்த மணி நேரம்',
      agreedDailyWageLabel: 'பேசிய தினக்கூலி (8 மணி)',
      recordExpectedLabel: 'இந்தப் பதிவின் எதிர்பார்க்கும் கூலி',
      recordStatusLabel: 'பணம் செலுத்தும் நிலை',
      wageSummaryHeading: 'கூலி மற்றும் பண வரவு சுருக்கம்',
      wageSummaryScopeNote: 'இந்த முதலாளியுடன் சேமித்த அனைத்து பதிவுகளின் மொத்தம்',
      employerTotalsHoursDaysLabel: 'மொத்த நாட்கள் & மணி நேரம்',
      totalExpectedWagesLabel: 'மொத்த எதிர்பார்க்கும் கூலி',
      advancesReceivedLabel: 'பெற்ற முன்பணம்',
      additionalPaymentsLabel: 'கூடுதல் பண வரவுகள்',
      outstandingBalanceLabel: 'நிலுவைத் தொகை',
      excessAdvanceLabel: 'கூடுதல் முன்பணம்',
      downloadPdfBtn: 'PDF பதிவிறக்கு',
      generatingPdfText: 'PDF தயாராகிறது...',
      shareReceiptBtn: 'ரசீதைப் பகிர்',
      copyTextBtn: 'உரையை நகலெடு',
      copiedTextSuccess: 'ரசீது விவரங்கள் நகலெடுக்கப்பட்டன.',
      closeBtn: 'மூடு',
      footerNote: 'ஷ்ரம்சாத்தி பதிவுகளிலிருந்து உருவாக்கப்பட்டது — இது சட்டப்பூர்வமாக அங்கீகரிக்கப்பட்ட ஆவணம் அல்ல. நாணயம்: ₹.',
      demoNotice: 'மாதிரி (Demo) பதிவு — பார்வைக்கு மட்டுமே',
    },
    sync: {
      onlineSynced: 'ஆன்லைன் · ஒத்திசைக்கப்பட்டது',
      offlineMode: 'ஆஃப்லைன் · சாதனத்தில் சேமிக்கப்படுகிறது',
      pendingLabel: 'ஒத்திசைவு நிலுவை',
      syncingLabel: 'ஒத்திசைக்கிறது...',
      syncNowBtn: 'இப்போது ஒத்திசை',
      savedOfflineNote: 'ஆஃப்லைனில் சேமிக்கப்பட்டது. இணையம் வந்ததும் தானாக ஒத்திசைக்கப்படும்.',
      offlineAiNote: 'இணையம் இல்லை. குரல் AI க்கு இணையம் தேவை; அல்லது கீழே கையால் உள்ளிட்டு ஆஃப்லைனில் சேமிக்கவும்.',
    },
    analytics: {
      title: 'வருமான பகுப்பாய்வு',
      subtitle: 'நீங்கள் சேமித்த உண்மை வேலை மற்றும் பணப் பதிவுகளிலிருந்து கணக்கிடப்பட்டது.',
      weeklyTab: 'வாராந்திர',
      monthlyTab: 'மாதாந்திர',
      hoursLabel: 'வேலை நேரம்',
      expectedLabel: 'எதிர்பார்க்கும் வருமானம்',
      receivedLabel: 'பெற்ற தொகை',
      outstandingLabel: 'நிலுவை கூலி',
      emptyState: 'வாராந்திர மற்றும் மாதாந்திர வரைபடங்களைப் பார்க்க வேலைப் பதிவுகளைச் சேமிக்கவும்.',
      periodCol: 'காலம்',
    },
    resources: {
      sectionTitle: 'அதிகாரப்பூர்வ தொழிலாளர் நலத்துறை தளங்கள் & புகார் வழிகள்',
      sectionSubtitle: 'கூலி புகார்கள், இ-ஷ்ரம் நலத்திட்டம் மற்றும் இலவச சட்ட உதவிக்கான அரசு தளங்கள்.',
      visitPortalBtn: 'அதிகாரப்பூர்வ தளத்தைத் திற',
      stepsLabel: 'பயன்படுத்தும் முறை:',
    },
    privacy: {
      buttonLabel: 'தரவு & தனியுரிமை',
      hideAmountsBtn: 'தொகையை மறை',
      showAmountsBtn: 'தொகையைக் காட்டு',
      modalTitle: 'தரவு பாதுகாப்பு & தனியுரிமை கட்டுப்பாடுகள்',
      noticeHeading: 'தனியுரிமை அறிவிப்பு',
      noticePoints: [
        'உங்கள் வேலைப் பதிவுகள், பண விவரங்கள் மற்றும் பெயர் உங்கள் சாதனம் மற்றும் ஆப் சேமிப்பில் மட்டுமே பாதுகாக்கப்படுகின்றன.',
        'ஷ்ரம்சாத்தி உங்கள் தனிப்பட்ட தகவலை விற்காது மற்றும் விளம்பர கண்காணிப்பு எதுவும் செய்யாது.',
        'PDF கூலி ரசீதைப் பகிரும் முன் விவரங்களைச் சரிபார்க்கவும்.',
      ],
      exportHeading: 'உங்கள் தரவைப் பதிவிறக்கவும்',
      exportJsonBtn: 'முழு காப்புப்பிரதி (JSON)',
      exportCsvBtn: 'வேலை வரலாறு (CSV)',
      deleteHeading: 'அனைத்து தரவையும் நீக்கு',
      deleteWarning: 'இந்தச் சாதனம் மற்றும் சர்வரிலிருந்து அனைத்து வேலைப் பதிவுகள், பணம் மற்றும் பெயரை நிரந்தரமாக நீக்கவும்.',
      deleteBtn: 'என் அனைத்து தரவையும் நீக்கு',
      confirmDeletePrompt: 'உறுதியாக நீக்கவா? சேமித்த அனைத்து பதிவுகளும் நிரந்தரமாக நீக்கப்படும்.',
      confirmDeleteBtn: 'ஆம், அனைத்தையும் நீக்கு',
      cancelBtn: 'ரத்து செய்',
      deletedSuccess: 'அனைத்து வேலைப் பதிவுகள், பண விவரங்கள் மற்றும் தனிப்பட்ட தகவல்கள் நீக்கப்பட்டுள்ளன.',
    },
    auth: {
      screenTitle: 'தொழிலாளர் கணக்கு உள்நுழைவு',
      screenSubtitle:
        'உங்கள் மொபைல் எண் மூலம் வேலைப் பதிவு, கூலி கணக்கு மற்றும் பண விவரங்களை பாதுகாப்பாக வைத்திருங்கள்.',
      loginTab: 'உள்நுழைக',
      registerTab: 'புதிய பதிவு',
      workerNameLabel: 'உங்கள் முழுப் பெயர்',
      workerNamePlaceholder: 'எ.கா. ராஜு குமார்',
      mobileLabel: '10 இலக்க மொபைல் எண்',
      mobilePlaceholder: '9876543210',
      pinLabel: 'ரகசிய PIN / கடவுச்சொல் (4+ எழுத்துகள்)',
      pinPlaceholder: 'PIN உள்ளிடவும்',
      confirmPinLabel: 'PIN உறுதிப்படுத்தவும்',
      confirmPinPlaceholder: 'மீண்டும் PIN உள்ளிடவும்',
      showPinBtn: 'காட்டு',
      hidePinBtn: 'மறை',
      loginBtn: 'என் பதிவேட்டில் உள்நுழைக',
      registerBtn: 'தனிப்பட்ட கணக்கை உருவாக்கு',
      loggingInText: 'உள்நுழைகிறது...',
      registeringText: 'கணக்கு உருவாகிறது...',
      logoutBtn: 'வெளியேறு',
      signedInAs: 'தொழிலாளர்',
      otpNoticeTitle: 'மொபைல் SMS OTP அமைக்கப்படவில்லை',
      otpNoticeBody:
        'உண்மையான SMS OTP சரிபார்ப்புக்கு Firebase Authentication (Phone Sign-In) அமைப்பு தேவை. போலி OTP இங்கு பயன்படுத்தப்படாது—மொபைல் எண் மற்றும் PIN மூலம் உள்நுழையவும் அல்லது டெமோ முறையைப் பார்க்கவும்.',
      demoButton: 'டெமோ முறையைப் பார்க்கவும் (கணக்கு தேவையில்லை)',
      demoSubtext:
        'தற்காலிக மாதிரி பதிவுகளை மட்டுமே காட்டும். உண்மையான தொழிலாளர் விவரங்கள் தனியாகப் பாதுகாக்கப்படும்.',
      demoActiveBadge: 'டெமோ முறை',
      demoActiveBanner:
        'டெமோ முறை இயக்கத்தில் உள்ளது: இவை தற்காலிக மாதிரிகள் மட்டுமே, எந்தக் கணக்கிலும் சேமிக்கப்படாது.',
      signInFromDemoBtn: 'உள்நுழைக / பதிவு செய்க',
      sessionExpiredError: 'உங்கள் அமர்வு முடிந்தது. மீண்டும் உள்நுழையவும்.',
      pinMismatchError: 'இரண்டு PIN எண்களும் பொருந்தவில்லை. சரியாக உள்ளிடவும்.',
      mobileInvalidError: 'சரியான 10 இலக்க இந்திய மொபைல் எண்ணை உள்ளிடவும்.',
      pinShortError: 'குறைந்தது 4 எழுத்துகள் கொண்ட PIN உள்ளிடவும்.',
      nameRequiredError: 'உங்கள் பெயரை உள்ளிடவும்.',
      accountNotFoundError:
        'இந்த மொபைல் எண்ணில் தொழிலாளர் கணக்கு எதுவும் இல்லை. எண்ணைச் சரிபார்க்கவும் அல்லது புதிய கணக்கை பதிவு செய்யவும்.',
      incorrectPinError: 'தவறான PIN. உங்கள் PIN-ஐச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
      mobileAlreadyRegisteredError:
        'இந்த மொபைல் எண் ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது. உள்நுழைக (Login) மூலம் செல்லவும்.',
      isolationNote: 'ஒவ்வொரு தொழிலாளரின் பதிவுகளும் தனித்தனியாக பாதுகாக்கப்படுகின்றன; மற்றவர்கள் பார்க்க முடியாது.',
    },
    errors: {
      micUnsupported: 'இந்த உலாவியில் நேரடி குரல் அறிதல் இல்லை. ஆடியோ பதிவு செய்யவும் அல்லது தட்டச்சு செய்யவும்.',
      micDenied: 'மைக் அனுமதி மறுக்கப்பட்டது. அனுமதி அளிக்கவும் அல்லது கையால் உள்ளிடவும்.',
      micNotFound: 'இந்தச் சாதனத்தில் மைக்ரோஃபோன் இல்லை. கையால் உள்ளிடவும்.',
      micBusy: 'மைக்ரோஃபோன் வேறு செயலியில் பயன்பாட்டில் உள்ளது. மீண்டும் முயற்சிக்கவும்.',
      noSpeechDetected: 'தெளிவான குரல் கேட்கவில்லை. மைக் அருகில் மீண்டும் பேசவும்.',
      genericMicError: 'குரல் பதிவில் சிக்கல். மீண்டும் பேசவும் அல்லது தட்டச்சு செய்யவும்.',
      networkError: 'சர்வர் இணைப்பு கிடைக்கவில்லை. மீண்டும் முயற்சிக்கவும்.',
    },
  },
  te: {
    appTagline: 'మీ గొంతు. మీ పని. మీ హక్కులు.',
    nav: {
      dashboard: 'హోమ్',
      diary: 'వాయిస్ డైరీ',
      calculator: 'లెక్కింపు',
      payments: 'చెల్లింపులు',
      history: 'చరిత్ర',
      rights: 'హక్కులు',
      speakToLog: 'మాట్లాడి రాయండి',
    },
    languageLabel: 'భాష',
    dashboard: {
      greetingPrefix: 'నమస్కారం',
      welcomeTitle: 'మీ గొంతుతో ప్రతిరోజూ పని వివరాలు నమోదు చేయండి',
      welcomeSubtitle:
        'యజమాని పేరు, పని గంటలు మరియు ఒప్పుకున్న కూలీని స్పష్టంగా రాయండి. బకాయిల లెక్క ఎప్పుడూ మర్చిపోకండి.',
      speakButton: 'మాట్లాడి పని నమోదు చేయండి',
      quickLogManual: 'చేత్తో రాయండి',
      quickAddPayment: 'చెల్లింపు రాయండి',
      quickCalculate: 'కూలీ లెక్క',
      quickRights: 'మీ హక్కులు',
      kpiWorkingDays: 'మొత్తం పని దినాలు',
      kpiHours: 'మొత్తం పని గంటలు',
      kpiExpected: 'రావాల్సిన కూలీ',
      kpiReceived: 'అందిన డబ్బు',
      kpiOutstanding: 'బాకీ ఉన్న మొత్తం',
      todaySummaryTitle: 'ఈరోజు పని సారాంశం',
      todayRecordsCount: 'ఈరోజు నమోదులు',
      noWorkToday: 'ఈరోజు పని ఇంకా నమోదు కాలేదు. మైక్ నొక్కి మీ పని వివరాలు చెప్పండి.',
      recentEntriesTitle: 'ఇటీవలి పని రికార్డులు',
      viewAllHistory: 'పూర్తి చరిత్ర చూడండి',
      demoBanner: 'ప్రస్తుతం నమూనా (Demo) డేటా చూపబడుతోంది. మీరు సేవ్ చేసే నిజమైన వివరాలు వేరుగా ఉంటాయి.',
      loadDemoButton: 'నమూనా డేటా చూడండి',
      clearDemoButton: 'నమూనా డేటా తీసివేయండి',
      emptyTitle: 'మీ కూలీ డైరీ సిద్ధంగా ఉంది',
      emptyDesc: 'మీ భాషలో మాట్లాడి పని నమోదు చేయండి లేదా నమూనా రికార్డులను లోడ్ చేసి చూడండి.',
    },
    diary: {
      title: 'వాయిస్ కూలీ డైరీ',
      subtitle:
        'తెలుగు, ఇంగ్లీష్ లేదా మిశ్రమ భాషలో మాట్లాడండి. సేవ్ చేసే ముందు వివరాలను సరిచూసి నిర్ధారించండి.',
      liveMicBtn: 'మైక్ నొక్కి మాట్లాడండి',
      stopMicBtn: 'ఆపండి',
      noiseSafeBtn: 'శబ్దం ఉందా? ఆడియో రికార్డ్ చేయండి',
      stopAudioBtn: 'ఆపి వ్రాయండి',
      analyzingText: 'మీ మాటను అర్థం చేసుకుంటోంది...',
      trySampleBtn: 'నమూనా వాక్యం ప్రయత్నించండి',
      sampleLabel: 'మీరు ఇలా మాట్లాడవచ్చు:',
      transcriptLabel: 'మీరు చెప్పిన మాటలు / నోట్',
      transcriptPlaceholder: 'పై మైక్ ద్వారా మాట్లాడండి లేదా ఇక్కడ టైప్ చేయండి...',
      analyzeTextBtn: 'వివరాలు తీసుకోండి',
      reviewTitle: 'సేవ్ చేసే ముందు పని వివరాలు నిర్ధారించండి',
      reviewSubtitle:
        'కింది వివరాలను తనిఖీ చేయండి. మేము ఎప్పుడూ కూలీని ఊహించము — లేని వివరాలను మీరే నమోదు చేయండి.',
      listenSummaryBtn: 'సారాంశం వినండి',
      missingWarningTitle: 'కొన్ని వివరాలు స్పష్టంగా వినిపించలేదు',
      missingWarningDesc: 'దయచేసి మళ్ళీ మాట్లాడండి లేదా ఖాళీగా ఉన్నవి కింద టైప్ చేయండి:',
      unclearWarning: 'మాట స్పష్టంగా లేదు. మైక్ దగ్గర మళ్ళీ చెప్పండి లేదా చేత్తో నింపండి.',
      employerLabel: 'యజమాని / మేస్త్రీ పేరు',
      employerPlaceholder: 'ఉదా: రమేష్ మేస్త్రీ',
      workTypeLabel: 'పని రకం',
      workTypePlaceholder: 'ఉదా: తాపీ పని, పెయింటింగ్',
      dateLabel: 'పని తేదీ',
      workingDaysLabel: 'పని రోజుల సంఖ్య',
      hoursLabel: 'పని చేసిన గంటలు',
      hoursPerDayLabel: 'రోజుకు పని చేసిన గంటలు',
      wageLabel: 'ఒప్పుకున్న రోజు కూలీ (₹ / 8 గంటలు)',
      advanceReceivedLabel: 'అందిన అడ్వాన్స్ (₹, ఐచ్ఛికం)',
      additionalPaymentLabel: 'అందిన అదనపు చెల్లింపు (₹, ఐచ్ఛికం)',
      notesLabel: 'గమనికలు (ఐచ్ఛికం)',
      notesPlaceholder: 'పని స్థలం లేదా ఇతర వివరాలు',
      calculatedExpectedLabel: 'లెక్కించిన రావాల్సిన కూలీ',
      totalHoursHint: 'మొత్తం గంటలు',
      paymentsPreviewLabel: 'నమోదయ్యే చెల్లింపులు',
      balancePreviewLabel: 'అంచనా బాకీ మొత్తం',
      autoPaymentSavedNote: 'పని రికార్డు మరియు చెల్లింపు వివరాలు సేవ్ చేయబడ్డాయి.',
      confirmCheckbox: 'ఈ పని గంటలు మరియు ఒప్పుకున్న కూలీ వివరాలు సరైనవని నిర్ధారిస్తున్నాను.',
      confirmSaveBtn: 'నిర్ధారించి సేవ్ చేయండి',
      resetBtn: 'క్లియర్ చేయండి',
      savedSuccess: 'పని రికార్డు సురక్షితంగా సేవ్ చేయబడింది.',
      validationError: 'దయచేసి యజమాని, పని రకం, తేదీ, రోజులు (>0), గంటలు (>0) మరియు కూలీ (>0) నమోదు చేయండి.',
      statusReady: 'సిద్ధం',
      statusRecording: 'వింటోంది',
      statusPaused: 'ఆగింది',
      statusProcessing: 'ప్రాసెస్ అవుతోంది',
      statusCompleted: 'వివరాలు సిద్ధం',
      statusNeedsCorrection: 'సవరణ అవసరం',
      statusError: 'లోపం',
      pauseRecordingBtn: 'ఆపండి',
      resumeRecordingBtn: 'కొనసాగించండి',
      cancelRecordingBtn: 'రద్దు చేయండి',
      retryRecordingBtn: 'మళ్ళీ ప్రయత్నించండి',
      stopAndProcessBtn: 'ఆపి వివరాలు తీయండి',
      selectLanguageLabel: 'మాట్లాడే భాష',
      workerNameLabel: 'కార్మికుడి పేరు (ఐచ్ఛికం)',
      hourlyWageLabel: 'గంట రేటు (₹ / గంటకు, ఐచ్ఛికం)',
      hoursInputModePerDay: 'రోజుకు గంటలు',
      hoursInputModeTotal: 'మొత్తం గంటలు',
      totalWageExplicitLabel: 'చెప్పిన మొత్తం కూలీ (₹)',
      extractedPaymentsTitle: 'గుర్తించిన చెల్లింపులు',
      clarificationTitle: 'సేవ్ చేసే ముందు చిన్న ప్రశ్నలు',
      confirmationCardTitle: 'నిర్ధారణ సారాంశం',
      editDetailsBtn: 'మార్చండి',
      cancelConfirmBtn: 'రద్దు చేయండి',
      duplicateRecordError: 'ఇదే యజమాని, పని మరియు తేదీతో రికార్డు ఇప్పటికే ఉంది.',
      postSaveSummaryTitle: 'సేవ్ చేసిన లెక్కల సారాంశం',
      aiExtractedBadge: 'AI విశ్లేషణ',
      fallbackExtractedBadge: 'స్థానిక విశ్లేషణ (Local fallback extraction)',
      fallbackNoticeTitle: 'స్థానిక విశ్లేషణ ఉపయోగించబడింది',
      retryAiExtractBtn: 'మళ్ళీ AI ప్రయత్నించండి',
      manualEditAlternativeBtn: 'చేత్తో సరిచూసి మార్చండి',
      editTranscriptHint: 'మళ్ళీ వివరాలు తీసే ముందు పైన ఉన్న మాటలను సవరించవచ్చు.',
    },
    calculator: {
      title: 'కూలీ కాలిక్యులేటర్ & తేడా తనిఖీ',
      subtitle: 'పని రోజులు, గంటల ప్రకారం రావాల్సిన కూలీని అందిన డబ్బుతో పోల్చి చూడండి.',
      modeManual: 'చేత్తో లెక్కింపు',
      modeFromRecords: 'సేవ్ చేసిన రికార్డుల నుండి',
      selectEmployerLabel: 'యజమానిని ఎంచుకోండి',
      allEmployersOption: 'అందరు యజమానులు',
      workingDaysLabel: 'పని రోజులు',
      hoursPerDayLabel: 'రోజుకు సగటు గంటలు',
      standardDayLabel: 'సాధారణ పని రోజు (గంటలు)',
      agreedWageLabel: 'ఒప్పుకున్న రోజు కూలీ (₹)',
      overtimeRateLabel: 'ఓవర్‌టైమ్ రేటు',
      overtimeNormal: '1x (సాధారణం)',
      overtime15: '1.5x',
      overtime2x: '2x (చట్టబద్ధ ఓవర్‌టైమ్)',
      paymentsReceivedLabel: 'అందిన మొత్తం డబ్బు (₹)',
      regularWagesLabel: 'సాధారణ కూలీ',
      overtimeWagesLabel: 'ఓవర్‌టైమ్ కూలీ',
      totalExpectedLabel: 'మొత్తం రావాల్సిన ఆదాయం',
      actualPaidLabel: 'అందిన చెల్లింపులు',
      balanceTitle: 'కూలీ పోలిక ఫలితం',
      statusUnderpaid: 'తక్కువ చెల్లింపు / మీకు రావాల్సిన బాకీ',
      statusSettled: 'కూలీ పూర్తిగా చెల్లించబడింది',
      statusOverpaid: 'అడ్వాన్స్ / అదనపు చెల్లింపు',
      formulaNote: 'గంట రేటు = ఒప్పుకున్న రోజు కూలీ ÷ సాధారణ రోజు గంటలు.',
    },
    payments: {
      title: 'పేమెంట్ ట్రాకర్',
      subtitle: 'అడ్వాన్స్, పాక్షిక మరియు పూర్తి కూలీ చెల్లింపులను యజమాని వారీగా నమోదు చేయండి.',
      addTitle: 'అందిన చెల్లింపును నమోదు చేయండి',
      employerLabel: 'యజమాని / మేస్త్రీ పేరు',
      employerPlaceholder: 'పేరు ఎంచుకోండి లేదా టైప్ చేయండి',
      amountLabel: 'అందిన మొత్తం (₹)',
      dateLabel: 'చెల్లింపు తేదీ',
      typeLabel: 'చెల్లింపు రకం',
      typeAdvance: 'అడ్వాన్స్ (ముందస్తు)',
      typePartial: 'పాక్షిక చెల్లింపు',
      typeFull: 'పూర్తి చెల్లింపు',
      notesLabel: 'గమనిక (ఐచ్ఛికం)',
      savePaymentBtn: 'చెల్లింపు సేవ్ చేయండి',
      ledgerTitle: 'యజమాని వారీగా బాకీ ఖాతా',
      transactionsTitle: 'చెల్లింపుల చరిత్ర',
      noPayments: 'ఇంకా చెల్లింపులు నమోదు కాలేదు.',
      expectedCol: 'రావాల్సినది',
      paidCol: 'అందినది',
      advanceCol: 'అడ్వాన్స్',
      outstandingCol: 'బాకీ',
      deleteConfirm: 'ఈ చెల్లింపును తొలగించాలా?',
      duplicateError: 'ఈ యజమాని, తేదీ మరియు మొత్తానికి ఇలాంటి చెల్లింపు ఇప్పటికే నమోదైంది.',
      totalExpectedLabel: 'మొత్తం ఆదాయం',
      totalReceivedLabel: 'అందిన డబ్బు',
      totalOutstandingLabel: 'బాకీ మొత్తం',
    },
    history: {
      title: 'పని చరిత్ర',
      subtitle: 'సేవ్ చేసిన పని రోజులు, గంటలు, కూలీ మరియు చెల్లింపు స్థితిని చూడండి.',
      searchPlaceholder: 'యజమాని లేదా పనిని వెతకండి...',
      filterAll: 'అన్నీ',
      filterUnpaid: 'బాకీ',
      filterPartial: 'పాక్షికం',
      filterPaid: 'పూర్తి',
      exportCsvBtn: 'CSV డౌన్‌లోడ్',
      noRecords: 'మీ శోధనకు సరిపోయే రికార్డులు లేవు.',
      editBtn: 'సవరించు',
      deleteBtn: 'తొలగించు',
      saveEditBtn: 'మార్పులు సేవ్ చేయండి',
      cancelBtn: 'రద్దు చేయండి',
      confirmDeleteTitle: 'పని రికార్డును తొలగించాలా?',
      confirmDeleteDesc: 'ఈ రికార్డు శాశ్వతంగా తొలగించబడుతుంది.',
      statusPaid: 'చెల్లించబడింది',
      statusPartial: 'పాక్షికం',
      statusUnpaid: 'బాకీ ఉంది',
      demoTag: 'డెమో డేటా',
    },
    rights: {
      title: 'పని ప్రదేశ హక్కుల సహాయకుడు',
      subtitle: 'భారతీయ కార్మిక హక్కుల గురించి మీ భాషలో సరళమైన సమాచారం.',
      disclaimerTitle: 'సాధారణ సమాచారం — ధృవీకరించబడిన న్యాయ సలహా కాదు',
      disclaimerBody:
        'ఇది సాధారణ అవగాహన సమాచారం మాత్రమే. మీ నిర్దిష్ట సమస్యకు న్యాయ సలహా కోసం లేబర్ ఆఫీసర్ లేదా NALSA ఉచిత న్యాయ సహాయం (15100) ని సంప్రదించండి.',
      listenBtn: 'వినండి',
      stopListenBtn: 'ఆపండి',
      askTitle: 'మీ హక్కుల గురించి ప్రశ్న అడగండి',
      askPlaceholder: 'బాకీ కూలీ, ఓవర్‌టైమ్, భద్రత లేదా ఇ-శ్రమ్ గురించి అడగండి...',
      askVoiceBtn: 'మాట్లాడి అడగండి',
      askSubmitBtn: 'సరళమైన వివరణ పొందండి',
      askingStatus: 'మీ భాషలో వివరణ సిద్ధమవుతోంది...',
      answerLabel: 'హక్కుల సమాచారం',
      helplinesTitle: 'అధికారిక కార్మిక హెల్ప్‌లైన్ నంబర్లు (భారతదేశం)',
    },
    receipt: {
      buttonLabel: 'రసీదు',
      title: 'డిజిటల్ కూలీ రసీదు',
      subtitle: 'మీరు సేవ్ చేసిన పని మరియు చెల్లింపు రికార్డుల ఆధారంగా రూపొందించబడిన రసీదు.',
      receiptNoLabel: 'రసీదు సంఖ్య',
      issueDateLabel: 'జారీ తేదీ',
      workerNameLabel: 'కార్మికుడి పేరు',
      workerNamePlaceholder: 'మీ పూర్తి పేరు నమోదు చేయండి (PDF కోసం అవసరం)',
      workerNameRequiredError: 'రసీదు డౌన్‌లోడ్ లేదా షేర్ చేసే ముందు దయచేసి మీ పేరు నమోదు చేయండి.',
      saveWorkerNameBtn: 'పేరు సేవ్ చేయండి',
      employerLabel: 'యజమాని / కాంట్రాక్టర్',
      workDetailsHeading: 'పని రికార్డు వివరాలు',
      workTypeLabel: 'పని రకం',
      workDateLabel: 'పని తేదీ',
      workDatesRangeLabel: 'పని చేసిన తేదీలు',
      workingDaysHoursLabel: 'రోజులు & గంటలు (ఈ ఎంట్రీ)',
      hoursWorkedLabel: 'పని చేసిన గంటలు',
      agreedDailyWageLabel: 'ఒప్పుకున్న రోజు కూలీ (8 గంటలు)',
      recordExpectedLabel: 'ఈ ఎంట్రీ రావాల్సిన కూలీ',
      recordStatusLabel: 'చెల్లింపు స్థితి',
      wageSummaryHeading: 'కూలీ & చెల్లింపుల సారాంశం',
      wageSummaryScopeNote: 'ఈ యజమానితో సేవ్ చేసిన అన్ని రికార్డుల మొత్తం',
      employerTotalsHoursDaysLabel: 'మొత్తం రోజులు & గంటలు',
      totalExpectedWagesLabel: 'మొత్తం రావాల్సిన కూలీ',
      advancesReceivedLabel: 'అందిన అడ్వాన్స్',
      additionalPaymentsLabel: 'అదనపు చెల్లింపులు',
      outstandingBalanceLabel: 'బాకీ ఉన్న మొత్తం',
      excessAdvanceLabel: 'అదనపు అడ్వాన్స్',
      downloadPdfBtn: 'PDF డౌన్‌లోడ్',
      generatingPdfText: 'PDF సిద్ధమవుతోంది...',
      shareReceiptBtn: 'రసీదు షేర్ చేయండి',
      copyTextBtn: 'వివరాలు కాపీ చేయండి',
      copiedTextSuccess: 'రసీదు వివరాలు కాపీ చేయబడ్డాయి.',
      closeBtn: 'మూసివేయండి',
      footerNote: 'శ్రమసాథి సేవ్ చేసిన రికార్డుల నుండి రూపొందించబడింది — ఇది చట్టబద్ధంగా ధృవీకరించబడిన పత్రం కాదు. కరెన్సీ: ₹.',
      demoNotice: 'నమూనా (Demo) రికార్డు — పరిశీలనకు మాత్రమే',
    },
    sync: {
      onlineSynced: 'ఆన్‌లైన్ · సింక్ పూర్తయింది',
      offlineMode: 'ఆఫ్‌లైన్ · ఫోన్‌లో సేవ్ అవుతోంది',
      pendingLabel: 'సింక్ పెండింగ్',
      syncingLabel: 'సింక్ అవుతోంది...',
      syncNowBtn: 'ఇప్పుడు సింక్ చేయండి',
      savedOfflineNote: 'ఆఫ్‌లైన్‌లో సేవ్ చేయబడింది. ఇంటర్నెట్ వచ్చిన వెంటనే ఆటోమేటిక్‌గా సింక్ అవుతుంది.',
      offlineAiNote: 'ఇంటర్నెట్ లేదు. వాయిస్ AI కోసం ఇంటర్నెట్ అవసరం, లేదా కింద చేత్తో నింపి ఆఫ్‌లైన్‌లో సేవ్ చేయండి.',
    },
    analytics: {
      title: 'ఆదాయ విశ్లేషణ',
      subtitle: 'మీరు సేవ్ చేసిన నిజమైన పని మరియు చెల్లింపు రికార్డుల నుండి లెక్కించబడింది.',
      weeklyTab: 'వారపు',
      monthlyTab: 'నెలవారీ',
      hoursLabel: 'పని గంటలు',
      expectedLabel: 'రావాల్సిన ఆదాయం',
      receivedLabel: 'అందిన చెల్లింపులు',
      outstandingLabel: 'బాకీ ఉన్న కూలీ',
      emptyState: 'వారపు మరియు నెలవారీ చార్ట్‌లను చూడటానికి పని రికార్డులను సేవ్ చేయండి.',
      periodCol: 'కాలం',
    },
    resources: {
      sectionTitle: 'అధికారిక కార్మిక శాఖ పోర్టల్స్ & ఫిర్యాదు మార్గాలు',
      sectionSubtitle: 'కూలీ ఫిర్యాదులు, ఇ-శ్రమ్ సంక్షేమం మరియు ఉచిత న్యాయ సహాయం కోసం ప్రభుత్వ వెబ్‌సైట్లు.',
      visitPortalBtn: 'అధికారిక పోర్టల్ తెరవండి',
      stepsLabel: 'ఎలా ఉపయోగించాలి:',
    },
    privacy: {
      buttonLabel: 'గోప్యత & డేటా',
      hideAmountsBtn: 'మొత్తాలు దాచండి',
      showAmountsBtn: 'మొత్తాలు చూపండి',
      modalTitle: 'డేటా రక్షణ & గోప్యతా నియంత్రణలు',
      noticeHeading: 'గోప్యతా గమనిక',
      noticePoints: [
        'మీ పని రికార్డులు, చెల్లింపులు మరియు పేరు మీ పరికరం మరియు యాప్ స్టోరేజ్‌లో మాత్రమే సురక్షితంగా ఉంటాయి.',
        'శ్రమసాథి మీ వ్యక్తిగత వివరాలను ఎవరికీ విక్రయించదు మరియు ప్రకటన ట్రాకర్లను ఉపయోగించదు.',
        'PDF కూలీ రసీదును షేర్ చేసే ముందు వివరాలను ఒకసారి సరిచూసుకోండి.',
      ],
      exportHeading: 'మీ డేటాను డౌన్‌లోడ్ చేయండి',
      exportJsonBtn: 'పూర్తి బ్యాకప్ (JSON)',
      exportCsvBtn: 'పని చరిత్ర (CSV)',
      deleteHeading: 'అన్ని డేటాను తొలగించండి',
      deleteWarning: 'ఈ పరికరం మరియు సర్వర్ నుండి మీ అన్ని పని రికార్డులు, చెల్లింపులు మరియు పేరును శాశ్వతంగా తొలగించండి.',
      deleteBtn: 'నా డేటా మొత్తం తొలగించండి',
      confirmDeletePrompt: 'మీరు ఖచ్చితంగా తొలగించాలనుకుంటున్నారా? సేవ్ చేసిన అన్ని రికార్డులు శాశ్వతంగా పోతాయి.',
      confirmDeleteBtn: 'అవును, అన్నీ తొలగించండి',
      cancelBtn: 'రద్దు చేయండి',
      deletedSuccess: 'అన్ని పని రికార్డులు, చెల్లింపులు మరియు వ్యక్తిగత వివరాలు తొలగించబడ్డాయి.',
    },
    auth: {
      screenTitle: 'కార్మిక ఖాతా లాగిన్',
      screenSubtitle:
        'మీ మొబైల్ నంబర్‌తో మీ పని డైరీ, కూలీ లెక్కలు మరియు చెల్లింపు వివరాలను సురక్షితంగా ఉంచండి.',
      loginTab: 'లాగిన్',
      registerTab: 'కొత్త నమోదు',
      workerNameLabel: 'మీ పూర్తి పేరు',
      workerNamePlaceholder: 'ఉదా. రాజు కుమార్',
      mobileLabel: '10 అంకెల మొబైల్ నంబర్',
      mobilePlaceholder: '9876543210',
      pinLabel: 'రహస్య PIN / పాస్‌వర్డ్ (4+ అక్షరాలు)',
      pinPlaceholder: 'PIN నమోదు చేయండి',
      confirmPinLabel: 'PIN నిర్ధారించండి',
      confirmPinPlaceholder: 'మళ్ళీ PIN నమోదు చేయండి',
      showPinBtn: 'చూపించు',
      hidePinBtn: 'దాచు',
      loginBtn: 'నా డైరీలోకి లాగిన్ అవ్వండి',
      registerBtn: 'ప్రైవేట్ ఖాతా సృష్టించండి',
      loggingInText: 'లాగిన్ అవుతోంది...',
      registeringText: 'ఖాతా సృష్టించబడుతోంది...',
      logoutBtn: 'లాగ్ అవుట్',
      signedInAs: 'కార్మికుడు',
      otpNoticeTitle: 'మొబైల్ SMS OTP సెటప్ చేయబడలేదు',
      otpNoticeBody:
        'నిజమైన SMS OTP ధృవీకరణకు Firebase Authentication (Phone Sign-In) అవసరం. ఇక్కడ నకిలీ OTP ఉపయోగించబడదు—దయచేసి మొబైల్ నంబర్ మరియు PIN తో లాగిన్ అవ్వండి లేదా డెమో మోడ్ చూడండి.',
      demoButton: 'డెమో మోడ్ చూడండి (ఖాతా అవసరం లేదు)',
      demoSubtext:
        'తాత్కాలిక నమూనా రికార్డులను మాత్రమే చూపుతుంది. అసలు కార్మికుల వివరాలు పూర్తిగా వేరుగా ఉంటాయి.',
      demoActiveBadge: 'డెమో మోడ్',
      demoActiveBanner:
        'డెమో మోడ్ సక్రియంగా ఉంది: ఇక్కడ మార్పులు తాత్కాలికం మాత్రమే, ఏ ఖాతాలోనూ సేవ్ చేయబడవు.',
      signInFromDemoBtn: 'లాగిన్ / నమోదు',
      sessionExpiredError: 'మీ సెషన్ ముగిసింది. దయచేసి మళ్ళీ లాగిన్ అవ్వండి.',
      pinMismatchError: 'రెండు PINలు సరిపోలలేదు. దయచేసి ఒకే PIN ఇవ్వండి.',
      mobileInvalidError: 'దయచేసి సరైన 10 అంకెల భారతీయ మొబైల్ నంబర్ నమోదు చేయండి.',
      pinShortError: 'కనీసం 4 అక్షరాల PIN నమోదు చేయండి.',
      nameRequiredError: 'దయచేసి మీ పేరును నమోదు చేయండి.',
      accountNotFoundError:
        'ఈ మొబైల్ నంబర్‌తో ఏ కార్మిక ఖాతా కనుగొనబడలేదు. దయచేసి నంబర్‌ను తనిఖీ చేయండి లేదా కొత్త ఖాతా నమోదు చేయండి.',
      incorrectPinError: 'తప్పు PIN. దయచేసి మీ PIN తనిఖీ చేసి మళ్ళీ ప్రయత్నించండి.',
      mobileAlreadyRegisteredError:
        'ఈ మొబైల్ నంబర్ ఇప్పటికే నమోదు చేయబడింది. దయచేసి లాగిన్ ట్యాబ్ ద్వారా సైన్ ఇన్ చేయండి.',
      isolationNote: 'ప్రతి కార్మికుడి రికార్డులు వేరుగా సురక్షితంగా ఉంటాయి; ఇతరులు చూడలేరు.',
    },
    errors: {
      micUnsupported: 'ఈ బ్రౌజర్‌లో ప్రత్యక్ష వాయిస్ గుర్తింపు లేదు. ఆడియో రికార్డ్ చేయండి లేదా టైప్ చేయండి.',
      micDenied: 'మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. అనుమతి ఇవ్వండి లేదా చేత్తో నమోదు చేయండి.',
      micNotFound: 'ఈ పరికరంలో మైక్రోఫోన్ కనుగొనబడలేదు. చేత్తో నమోదు చేయండి.',
      micBusy: 'మైక్రోఫోన్ మరొక యాప్‌లో ఉపయోగంలో ఉంది. మళ్ళీ ప్రయత్నించండి లేదా టైప్ చేయండి.',
      noSpeechDetected: 'స్పష్టమైన మాట వినిపించలేదు. మైక్ దగ్గర మళ్ళీ మాట్లాడండి.',
      genericMicError: 'వాయిస్ రికార్డింగ్‌లో సమస్య వచ్చింది. మళ్ళీ ప్రయత్నించండి.',
      networkError: 'సర్వర్‌కు కనెక్ట్ కాలేకపోయింది. దయచేసి మళ్ళీ ప్రయత్నించండి.',
    },
  },
};
