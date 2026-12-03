import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Scale,
  Video,
  FileText,
  UploadCloud,
  Play,
  RefreshCw,
  Plus,
  X,
  Eye,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { adminApi } from '../../_config/api';
import {
  DEFAULT_STATES_LIST,
  DEFAULT_SECTIONS_CONFIG,
  DEFAULT_SECTION,
  DEFAULT_ACTS_LIST,
  loadStoredCustomSections,
  saveStoredCustomSections,
  loadStoredCustomStates,
  saveStoredCustomStates,
  loadStoredCustomActs,
  saveStoredCustomActs,
  mergeSectionsConfig,
  mergeStatesList,
  mergeActsList,
  resolveLawPreview
} from '../../utils/lawMedia';

const LawClassificationFields = ({
  t,
  sectionsConfig,
  actsList,
  statesList,
  section,
  onSectionChange,
  lawModule,
  onLawModuleChange,
  act,
  onActChange,
  stateVal,
  onStateChange,
  manualSection,
  setManualSection,
  manualModule,
  setManualModule,
  manualAct,
  setManualAct,
  manualState,
  setManualState,
  onAddSection,
  onAddModule,
  onAddAct,
  onAddState
}) => {
  const [showAddSection, setShowAddSection] = useState(false);
  const [showAddModule, setShowAddModule] = useState(false);
  const [showAddAct, setShowAddAct] = useState(false);
  const [showAddState, setShowAddState] = useState(false);

  const moduleOptions = sectionsConfig[section] || [];

  const submitManualSection = () => {
    const added = onAddSection(manualSection);
    if (added) {
      setShowAddSection(false);
    }
  };

  const submitManualModule = () => {
    const added = onAddModule(section, manualModule);
    if (added) {
      setShowAddModule(false);
    }
  };

  const submitManualAct = () => {
    const added = onAddAct(manualAct);
    if (added) {
      setShowAddAct(false);
    }
  };

  const submitManualState = () => {
    const added = onAddState(manualState);
    if (added) {
      setShowAddState(false);
    }
  };

  return (
    <>
      {/* Law Module Dropdown + Manual Add */}
      <div className="form-group">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <label style={{ margin: 0 }}>{t('Law Module', 'लॉ मॉड्यूल')}</label>
          <button
            type="button"
            onClick={() => setShowAddModule((prev) => !prev)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#0284c7',
              fontSize: '12px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
              padding: 0
            }}
          >
            <Plus size={13} />
            {showAddModule ? t('Close', 'बंद करें') : t('Add Manually', 'मैन्युअल जोड़ें')}
          </button>
        </div>

        <select
          className="form-control"
          value={lawModule}
          onChange={(e) => onLawModuleChange(e.target.value)}
        >
          {moduleOptions.length === 0 ? (
            <option value="">{t('No module yet — add manually', 'कोई मॉड्यूल नहीं — मैन्युअल जोड़ें')}</option>
          ) : (
            moduleOptions.map((mod) => (
              <option key={mod} value={mod}>{mod}</option>
            ))
          )}
        </select>

        {showAddModule && (
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <input
              type="text"
              className="form-control"
              placeholder={t('e.g. POCSO Act, 2012 or custom topic...', 'उदा. POCSO Act, 2012 या नया टॉपिक...')}
              value={manualModule}
              onChange={(e) => setManualModule(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  submitManualModule();
                }
              }}
            />
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={submitManualModule}
              style={{ whiteSpace: 'nowrap' }}
            >
              {t('Add', 'जोड़ें')}
            </button>
          </div>
        )}
      </div>

      {/* Act Dropdown + Manual Add */}
      <div className="form-group">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <label style={{ margin: 0 }}>{t('Act', 'अधिनियम (Act)')}</label>
          <button
            type="button"
            onClick={() => setShowAddAct((prev) => !prev)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#0284c7',
              fontSize: '12px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
              padding: 0
            }}
          >
            <Plus size={13} />
            {showAddAct ? t('Close', 'बंद करें') : t('Add Manually', 'मैन्युअल जोड़ें')}
          </button>
        </div>

        <select
          className="form-control"
          value={act}
          onChange={(e) => onActChange(e.target.value)}
        >
          {actsList.map((actItem) => (
            <option key={actItem} value={actItem}>{actItem}</option>
          ))}
        </select>

        {showAddAct && (
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <input
              type="text"
              className="form-control"
              placeholder={t('e.g. POCSO Act, 2012 or IT Act, 2000...', 'उदा. POCSO Act, 2012 या IT Act...')}
              value={manualAct}
              onChange={(e) => setManualAct(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  submitManualAct();
                }
              }}
            />
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={submitManualAct}
              style={{ whiteSpace: 'nowrap' }}
            >
              {t('Add', 'जोड़ें')}
            </button>
          </div>
        )}
      </div>

      {/* Legal Section Dropdown + Manual Add */}
      <div className="form-group">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <label style={{ margin: 0 }}>{t('Legal Section (Syllabus)', 'कानूनी धारा / भाग')}</label>
          <button
            type="button"
            onClick={() => setShowAddSection((prev) => !prev)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#0284c7',
              fontSize: '12px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
              padding: 0
            }}
          >
            <Plus size={13} />
            {showAddSection ? t('Close', 'बंद करें') : t('Add Custom', 'मैन्युअल जोड़ें')}
          </button>
        </div>

        <select
          className="form-control"
          value={section}
          onChange={(e) => onSectionChange(e.target.value)}
        >
          {Object.keys(sectionsConfig).map((sec) => (
            <option key={sec} value={sec}>{sec}</option>
          ))}
        </select>

        {showAddSection && (
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <input
              type="text"
              className="form-control"
              placeholder={t('Enter new section name...', 'नया सेक्शन नाम लिखें...')}
              value={manualSection}
              onChange={(e) => setManualSection(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  submitManualSection();
                }
              }}
            />
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={submitManualSection}
              style={{ whiteSpace: 'nowrap' }}
            >
              {t('Add', 'जोड़ें')}
            </button>
          </div>
        )}
      </div>

      {/* Applicable State Dropdown + Manual Add */}
      <div className="form-group">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <label style={{ margin: 0 }}>{t('Applicable State', 'लागू राज्य')}</label>
          <button
            type="button"
            onClick={() => setShowAddState((prev) => !prev)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#0284c7',
              fontSize: '12px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
              padding: 0
            }}
          >
            <Plus size={13} />
            {showAddState ? t('Close', 'बंद करें') : t('Add State', 'राज्य जोड़ें')}
          </button>
        </div>

        <select
          className="form-control"
          value={stateVal}
          onChange={(e) => onStateChange(e.target.value)}
        >
          {statesList.map((st) => (
            <option key={st} value={st}>{st}</option>
          ))}
        </select>

        {showAddState && (
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <input
              type="text"
              className="form-control"
              placeholder={t('Enter state name...', 'राज्य का नाम लिखें...')}
              value={manualState}
              onChange={(e) => setManualState(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  submitManualState();
                }
              }}
            />
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={submitManualState}
              style={{ whiteSpace: 'nowrap' }}
            >
              {t('Add', 'जोड़ें')}
            </button>
          </div>
        )}
      </div>
    </>
  );
};

const LawContent = ({ isHindi }) => {
  const [toast, setToast] = useState('');
  const pdfInputRef = useRef(null);

  // Shared custom sections & states (saved in localStorage + hydrated from DB items)
  const [sectionsConfig, setSectionsConfig] = useState(() =>
    mergeSectionsConfig(DEFAULT_SECTIONS_CONFIG, loadStoredCustomSections())
  );
  const [statesList, setStatesList] = useState(() =>
    mergeStatesList(DEFAULT_STATES_LIST, loadStoredCustomStates())
  );
  const [actsList, setActsList] = useState(() =>
    mergeActsList(DEFAULT_ACTS_LIST, loadStoredCustomActs())
  );

  // Unified Legal Content Form State (Video, Case Study PDF, or Both)
  const [includeVideo, setIncludeVideo] = useState(true);
  const [includePdf, setIncludePdf] = useState(false);
  const [contentTitle, setContentTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [pdfFile, setPdfFile] = useState(null);
  const [section, setSection] = useState(DEFAULT_SECTION);
  const [lawModule, setLawModule] = useState(DEFAULT_SECTIONS_CONFIG[DEFAULT_SECTION][0]);
  const [act, setAct] = useState(DEFAULT_ACTS_LIST[0]);
  const [stateVal, setStateVal] = useState('Central');
  const [manualSection, setManualSection] = useState('');
  const [manualModule, setManualModule] = useState('');
  const [manualAct, setManualAct] = useState('');
  const [manualState, setManualState] = useState('');

  const [loading, setLoading] = useState(false);
  const [lawList, setLawList] = useState([]);
  const [listLoading, setListLoading] = useState(false);
  const [filterSection, setFilterSection] = useState('All');
  const [filterType, setFilterType] = useState('All');

  // In-app Streaming / Viewer Modal State
  const [viewerItem, setViewerItem] = useState(null);
  const [streamStatus, setStreamStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [useDocsFallback, setUseDocsFallback] = useState(false);

  const t = (en, hi) => (isHindi ? hi : en);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const addCustomSectionToDropdown = useCallback((rawName, setSelectedSection, setSelectedModule, clearInput) => {
    const clean = String(rawName || '').trim();
    if (!clean) return null;

    setSectionsConfig((prev) => {
      const next = mergeSectionsConfig(prev, { [clean]: [] });
      saveStoredCustomSections(next);
      return next;
    });
    setSelectedSection(clean);
    setSelectedModule((sectionsConfig[clean] || [])[0] || '');
    clearInput('');
    showToast(isHindi ? 'नया सेक्शन ड्रॉपडाउन में जुड़ गया!' : 'Custom section added to dropdown!');
    return clean;
  }, [isHindi, sectionsConfig]);

  const addCustomModuleToDropdown = useCallback((targetSection, rawModule, setSelectedModule, clearInput) => {
    const cleanSection = String(targetSection || '').trim() || DEFAULT_SECTION;
    const cleanModule = String(rawModule || '').trim();
    if (!cleanModule) return null;

    setSectionsConfig((prev) => {
      const next = mergeSectionsConfig(prev, { [cleanSection]: [cleanModule] });
      saveStoredCustomSections(next);
      return next;
    });
    setSelectedModule(cleanModule);
    clearInput('');
    showToast(isHindi ? 'नया मॉड्यूल ड्रॉपडाउन में जुड़ गया!' : 'Custom module added to dropdown!');
    return cleanModule;
  }, [isHindi]);

  const addCustomActToDropdown = useCallback((rawAct, setSelectedAct, clearInput) => {
    const cleanAct = String(rawAct || '').trim();
    if (!cleanAct) return null;

    setActsList((prev) => {
      const next = mergeActsList(prev, [cleanAct]);
      saveStoredCustomActs(next);
      return next;
    });
    setSelectedAct(cleanAct);
    clearInput('');
    showToast(isHindi ? 'नया अधिनियम ड्रॉपडाउन में जुड़ गया!' : 'Custom act added to dropdown!');
    return cleanAct;
  }, [isHindi]);

  const addCustomStateToDropdown = useCallback((rawState, setSelectedState, clearInput) => {
    const cleanState = String(rawState || '').trim();
    if (!cleanState) return null;

    setStatesList((prev) => {
      const next = mergeStatesList(prev, [cleanState]);
      saveStoredCustomStates(next);
      return next;
    });
    setSelectedState(cleanState);
    clearInput('');
    showToast(isHindi ? 'नया राज्य ड्रॉपडाउन में जुड़ गया!' : 'Custom state added to dropdown!');
    return cleanState;
  }, [isHindi]);

  // Fetch all published Law Content via Axios
  const fetchLawList = useCallback(async () => {
    try {
      setListLoading(true);
      const res = await adminApi.getLawContent();
      if (res.data?.success && Array.isArray(res.data.data)) {
        const items = res.data.data;
        setLawList(items);
        setSectionsConfig((prev) => {
          const next = mergeSectionsConfig(prev, items);
          saveStoredCustomSections(next);
          return next;
        });
        setStatesList((prev) => {
          const next = mergeStatesList(prev, items.map((item) => item.state));
          saveStoredCustomStates(next);
          return next;
        });
        setActsList((prev) => {
          const next = mergeActsList(prev, items.map((item) => item.act));
          saveStoredCustomActs(next);
          return next;
        });
      }
    } catch {
      console.error('Law content request failed.');
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLawList();
  }, [fetchLawList]);

  const openViewer = (item) => {
    setViewerItem(item);
    setStreamStatus('loading');
    setUseDocsFallback(false);
  };

  // Unified Publish Handler (Video, Case Study PDF, or Both)
  const handlePublishContent = async (e) => {
    e.preventDefault();
    if (!includeVideo && !includePdf) {
      return alert(t('Please select Video, Case Study PDF, or both', 'कृपया वीडियो, केस स्टडी पीडीएफ, या दोनों चुनें'));
    }
    if (includeVideo && !videoUrl.trim()) {
      return alert(t('Please enter the Video URL', 'कृपया वीडियो यूआरएल दर्ज करें'));
    }
    if (includePdf && !pdfFile) {
      return alert(t('Please select a PDF file', 'कृपया एक पीडीएफ फ़ाइल चुनें'));
    }

    const chosenSection = manualSection.trim()
      ? addCustomSectionToDropdown(manualSection, setSection, setLawModule, setManualSection)
      : section;
    const chosenModule = manualModule.trim()
      ? addCustomModuleToDropdown(chosenSection, manualModule, setLawModule, setManualModule)
      : lawModule;
    const chosenAct = manualAct.trim()
      ? addCustomActToDropdown(manualAct, setAct, setManualAct)
      : act;
    const chosenState = manualState.trim()
      ? addCustomStateToDropdown(manualState, setStateVal, setManualState)
      : stateVal;

    try {
      setLoading(true);
      const publishedLabels = [];

      if (includeVideo) {
        const videoRes = await adminApi.addLegalVideo({
          title: contentTitle.trim(),
          url: videoUrl.trim(),
          section: chosenSection,
          lawModule: chosenModule,
          act: chosenAct,
          category: chosenSection, // backward compatibility
          state: chosenState
        });
        if (!videoRes.data?.success) {
          throw new Error(videoRes.data?.message || 'Failed to publish video');
        }
        publishedLabels.push(t('Video', 'वीडियो'));
      }

      if (includePdf) {
        const formData = new FormData();
        formData.append('title', contentTitle.trim());
        formData.append('section', chosenSection);
        formData.append('lawModule', chosenModule);
        formData.append('act', chosenAct);
        formData.append('category', chosenSection); // backward compatibility
        formData.append('state', chosenState);
        formData.append('pdf', pdfFile);

        const pdfRes = await adminApi.uploadLegalPdf(formData);
        if (!pdfRes.data?.success) {
          throw new Error(pdfRes.data?.message || 'Failed to upload PDF');
        }
        publishedLabels.push(t('Case Study PDF', 'केस स्टडी पीडीएफ'));
      }

      showToast(
        isHindi
          ? `${publishedLabels.join(' और ')} सफलतापूर्वक प्रकाशित!`
          : `${publishedLabels.join(' & ')} published successfully!`
      );
      setContentTitle('');
      setVideoUrl('');
      setPdfFile(null);
      if (pdfInputRef.current) {
        pdfInputRef.current.value = '';
      }
      fetchLawList();
    } catch (err) {
      console.error('Law content publishing failed.');
      alert(err?.message || 'Failed to publish legal content');
    } finally {
      setLoading(false);
    }
  };

  // Filtered List based on Section & Type filters
  const displayedList = lawList.filter((item) => {
    const matchesSection =
      filterSection === 'All' ||
      item.section === filterSection ||
      item.category === filterSection;
    const matchesType = filterType === 'All' || item.type === filterType;
    return matchesSection && matchesType;
  });

  const viewerPreview = viewerItem ? resolveLawPreview(viewerItem) : null;

  return (
    <div className="content">
      {/* Toast popup */}
      {toast && (
        <div style={{ position: 'fixed', top: '24px', right: '24px', zIndex: 9999, background: '#10b981', color: 'white', padding: '14px 20px', borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)', fontWeight: 600 }}>
          <span>{toast}</span>
        </div>
      )}

      {/* MANDATORY PLATFORM LEGAL DISCLAIMER BANNER */}
      <div style={{
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderLeft: '4px solid #0284c7',
        borderRadius: '14px',
        padding: '18px 22px',
        marginBottom: '26px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#0369a1', fontWeight: '800', fontSize: '14px', marginBottom: '6px' }}>
          <Scale size={18} />
          <span>{t('MANDATORY PLATFORM LEGAL DISCLAIMER (DPDP Act & Safe-Harbor)', 'अनिवार्य प्लेटफ़ॉर्म कानूनी अस्वीकरण')}</span>
        </div>
        <p style={{ margin: 0, fontSize: '13px', color: '#475569', lineHeight: 1.6 }}>
          {t(
            'Track Loved Ones App operates strictly as a technological intermediary and neutral educational venue. The legal materials, section summaries, and video link resources hosted in this portal do not constitute formal legal advice, statutory representation, or professional advocacy. Utilization does not establish an attorney-client relationship.',
            'ट्रैक लव्ड वन्स ऐप केवल एक तकनीकी मध्यस्थ और तटस्थ शैक्षिक स्थल के रूप में कार्य करता है। इस पोर्टल में होस्ट की गई कानूनी सामग्री औपचारिक कानूनी सलाह या वकालत का गठन नहीं करती है।'
          )}
        </p>
      </div>

      {/* Unified Single Legal Content Form */}
      <div className="card" style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <Scale size={20} color="#0ea5e9" />
          <h3 style={{ margin: 0 }}>{t('Add Legal Content (Video & Case Study)', 'कानूनी सामग्री जोड़ें (वीडियो और केस स्टडी)')}</h3>
        </div>

        <form onSubmit={handlePublishContent}>
          <div className="form-group">
            <label>{t('Title', 'शीर्षक')}</label>
            <input
              type="text"
              className="form-control"
              placeholder={t('Enter title for video / case study...', 'वीडियो / केस स्टडी का शीर्षक लिखें...')}
              value={contentTitle}
              onChange={(e) => setContentTitle(e.target.value)}
              required
            />
          </div>

          <LawClassificationFields
            t={t}
            sectionsConfig={sectionsConfig}
            actsList={actsList}
            statesList={statesList}
            section={section}
            onSectionChange={(newSec) => {
              setSection(newSec);
              setLawModule(sectionsConfig[newSec]?.[0] || '');
            }}
            lawModule={lawModule}
            onLawModuleChange={setLawModule}
            act={act}
            onActChange={setAct}
            stateVal={stateVal}
            onStateChange={setStateVal}
            manualSection={manualSection}
            setManualSection={setManualSection}
            manualModule={manualModule}
            setManualModule={setManualModule}
            manualAct={manualAct}
            setManualAct={setManualAct}
            manualState={manualState}
            setManualState={setManualState}
            onAddSection={(val) => addCustomSectionToDropdown(val, setSection, setLawModule, setManualSection)}
            onAddModule={(sec, val) => addCustomModuleToDropdown(sec, val, setLawModule, setManualModule)}
            onAddAct={(val) => addCustomActToDropdown(val, setAct, setManualAct)}
            onAddState={(val) => addCustomStateToDropdown(val, setStateVal, setManualState)}
          />

          {/* Checkboxes: Upload Video, Case Study PDF, or Both */}
          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '8px' }}>
              {t('Select Upload Type (Video, Case Study, or Both)', 'अपलोड प्रकार चुनें (वीडियो, केस स्टडी, या दोनों)')}
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <label style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 14px',
                borderRadius: '10px',
                border: includeVideo ? '1.5px solid #0ea5e9' : '1px solid #cbd5e1',
                background: includeVideo ? '#f0f9ff' : '#ffffff',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '13.5px'
              }}>
                <input
                  type="checkbox"
                  checked={includeVideo}
                  onChange={(e) => setIncludeVideo(e.target.checked)}
                />
                <Video size={16} color="#0ea5e9" />
                <span>{t('Video URL', 'वीडियो यूआरएल')}</span>
              </label>

              <label style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 14px',
                borderRadius: '10px',
                border: includePdf ? '1.5px solid #8b5cf6' : '1px solid #cbd5e1',
                background: includePdf ? '#f5f3ff' : '#ffffff',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '13.5px'
              }}>
                <input
                  type="checkbox"
                  checked={includePdf}
                  onChange={(e) => setIncludePdf(e.target.checked)}
                />
                <FileText size={16} color="#8b5cf6" />
                <span>{t('Case Study PDF', 'केस स्टडी पीडीएफ')}</span>
              </label>
            </div>
          </div>

          {includeVideo && (
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ margin: 0 }}>{t('YouTube / Video Stream URL', 'यूट्यूब / वीडियो स्ट्रीम यूआरएल')}</label>
                {videoUrl.trim() && (
                  <button
                    type="button"
                    onClick={() => openViewer({
                      title: contentTitle || t('Video Stream Preview', 'वीडियो स्ट्रीम पूर्वावलोकन'),
                      type: 'video',
                      url: videoUrl,
                      section,
                      lawModule,
                      act,
                      state: stateVal
                    })}
                    style={{
                      background: '#e0f2fe',
                      color: '#0369a1',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '3px 8px',
                      fontSize: '11.5px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <Play size={11} />
                    {t('Test Stream', 'स्ट्रीम जाँचें')}
                  </button>
                )}
              </div>
              <input
                type="url"
                className="form-control"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=... or direct stream URL"
                required={includeVideo}
              />
            </div>
          )}

          {includePdf && (
            <div className="form-group">
              <label>{t('Select Case Study PDF Document', 'केस स्टडी पीडीएफ दस्तावेज़ चुनें')}</label>
              <input
                ref={pdfInputRef}
                type="file"
                className="form-control"
                accept=".pdf"
                onChange={(e) => setPdfFile(e.target.files[0])}
                required={includePdf}
              />
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || (!includeVideo && !includePdf)}
            style={{ width: '100%', opacity: loading || (!includeVideo && !includePdf) ? 0.7 : 1 }}
          >
            <UploadCloud size={16} />{' '}
            {loading
              ? t('Publishing...', 'प्रकाशित हो रहा है...')
              : includeVideo && includePdf
                ? t('Publish Video & Case Study', 'वीडियो और केस स्टडी प्रकाशित करें')
                : includePdf
                  ? t('Upload Case Study PDF', 'केस स्टडी पीडीएफ अपलोड करें')
                  : t('Publish Video', 'वीडियो प्रकाशित करें')}
          </button>
        </form>
      </div>

      {/* Published Law Content List */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Scale size={20} color="#0ea5e9" />
            <h3 style={{ margin: 0 }}>{t('Published Legal Resources', 'प्रकाशित कानूनी संसाधन')} ({displayedList.length})</h3>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {/* Type Filter */}
            <select
              className="form-control"
              style={{ width: 'auto', fontSize: '13px', padding: '6px 12px' }}
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="All">{t('All Types', 'सभी प्रकार')}</option>
              <option value="video">{t('Videos', 'वीडियो')}</option>
              <option value="pdf">{t('Case Study PDFs', 'पीडीएफ')}</option>
            </select>

            {/* Section Filter */}
            <select
              className="form-control"
              style={{ width: 'auto', fontSize: '13px', padding: '6px 12px' }}
              value={filterSection}
              onChange={(e) => setFilterSection(e.target.value)}
            >
              <option value="All">{t('All Sections', 'सभी धाराएँ')}</option>
              {Object.keys(sectionsConfig).map((sec) => (
                <option key={sec} value={sec}>{sec.split(':')[0]}</option>
              ))}
            </select>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={fetchLawList}
              disabled={listLoading}
              style={{ padding: '6px 12px', fontSize: '13px' }}
            >
              <RefreshCw size={14} className={listLoading ? 'spin' : ''} /> {t('Refresh', 'रिफ्रेश')}
            </button>
          </div>
        </div>

        {listLoading ? (
          <div style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
            {t('Loading content...', 'सामग्री लोड हो रही है...')}
          </div>
        ) : displayedList.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
            {t('No legal resources published yet for this selection.', 'इस चयन के लिए अभी तक कोई कानूनी संसाधन प्रकाशित नहीं किया गया है।')}
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>{t('Title', 'शीर्षक')}</th>
                  <th>{t('Type', 'प्रकार')}</th>
                  <th>{t('Section & Law Module', 'धारा एवं अधिनियम')}</th>
                  <th>{t('State', 'राज्य')}</th>
                  <th>{t('Action', 'कार्रवाई')}</th>
                </tr>
              </thead>
              <tbody>
                {displayedList.map((item) => {
                  const sectionName = item.section || item.category || '1';
                  const isSec1 = sectionName.startsWith('1') || sectionName.includes('Section 1');
                  const isSec2 = sectionName.startsWith('2') || sectionName.includes('Section 2');

                  return (
                    <tr key={item._id}>
                      <td>
                        <div style={{ fontWeight: '600', color: '#0f172a' }}>{item.title}</div>
                        {(item.lawModule || item.act) && (
                          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                            {[item.lawModule, item.act].filter(Boolean).join(' · ')}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${item.type === 'video' ? 'badge-primary' : 'badge-secondary'}`} style={{ textTransform: 'capitalize' }}>
                          {item.type === 'video' ? '🎬 Video' : '📄 PDF'}
                        </span>
                      </td>
                      <td>
                        <span style={{
                          display: 'inline-block',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '11.5px',
                          fontWeight: '700',
                          background: isSec1 ? '#e0f2fe' : isSec2 ? '#f3e8ff' : '#ecfdf5',
                          color: isSec1 ? '#0369a1' : isSec2 ? '#7e22ce' : '#047857'
                        }}>
                          {sectionName.split(':')[0]}
                        </span>
                      </td>
                      <td>{item.state || 'Central'}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() => openViewer(item)}
                          className="btn btn-primary"
                          style={{ padding: '6px 12px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                        >
                          {item.type === 'video' ? <Play size={13} /> : <Eye size={13} />}
                          {item.type === 'video' ? t('Stream in Admin', 'यहीं चलाएं') : t('View PDF', 'यहीं देखें')}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* IN-APP STREAMING & PDF VIEWER MODAL (No external YouTube redirect) */}
      {viewerItem && viewerPreview && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(15, 23, 42, 0.78)',
            backdropFilter: 'blur(6px)',
            padding: '20px'
          }}
          onClick={() => setViewerItem(null)}
        >
          <div
            style={{
              background: '#ffffff',
              width: '100%',
              maxWidth: '880px',
              borderRadius: '18px',
              overflow: 'hidden',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
              border: '1px solid #e2e8f0'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{
              background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
              color: '#ffffff',
              padding: '16px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px'
            }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span className={`badge ${viewerItem.type === 'video' ? 'badge-primary' : 'badge-secondary'}`}>
                    {viewerItem.type === 'video' ? t('In-App Stream', 'इन-ऐप स्ट्रीम') : 'PDF Preview'}
                  </span>
                  {viewerItem.state && (
                    <span style={{ fontSize: '12px', color: '#cbd5e1' }}>• {viewerItem.state}</span>
                  )}
                  {viewerPreview.kind !== 'empty' && (
                    <span style={{ fontSize: '12px', color: streamStatus === 'error' ? '#fca5a5' : '#86efac', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      {streamStatus === 'error' ? <AlertCircle size={13} /> : <CheckCircle2 size={13} />}
                      {streamStatus === 'error'
                        ? t('Stream error detected', 'स्ट्रीम लोड नहीं हुई')
                        : streamStatus === 'ready'
                          ? t('Stream ready', 'स्ट्रीम तैयार')
                          : t('Loading player...', 'लोड हो रहा है...')}
                    </span>
                  )}
                </div>
                <h3 style={{ margin: '6px 0 0', fontSize: '17px', fontWeight: '800', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {viewerItem.title}
                </h3>
                {viewerItem.lawModule && (
                  <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                    {viewerItem.section || viewerItem.category} — {viewerItem.lawModule}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setViewerItem(null)}
                style={{
                  background: 'rgba(255, 255, 255, 0.14)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '34px',
                  height: '34px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  cursor: 'pointer',
                  flexShrink: 0
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Player / Document Container */}
            <div style={{ padding: '20px', background: '#f8fafc' }}>
              {viewerPreview.kind === 'youtube' && (
                <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', borderRadius: '12px', background: '#000' }}>
                  <iframe
                    src={viewerPreview.embedUrl}
                    title={viewerItem.title}
                    onLoad={() => setStreamStatus('ready')}
                    onError={() => setStreamStatus('error')}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                  />
                </div>
              )}

              {viewerPreview.kind === 'video' && (
                <video
                  src={viewerPreview.streamUrl}
                  controls
                  autoPlay
                  onCanPlay={() => setStreamStatus('ready')}
                  onError={() => setStreamStatus('error')}
                  style={{ width: '100%', maxHeight: '65vh', borderRadius: '12px', background: '#000', display: 'block' }}
                />
              )}

              {viewerPreview.kind === 'iframe' && (
                <iframe
                  src={viewerPreview.embedUrl}
                  title={viewerItem.title}
                  onLoad={() => setStreamStatus('ready')}
                  onError={() => setStreamStatus('error')}
                  allowFullScreen
                  style={{ width: '100%', height: '65vh', border: 'none', borderRadius: '12px', background: '#000' }}
                />
              )}

              {viewerPreview.kind === 'pdf' && (
                <iframe
                  src={useDocsFallback ? viewerPreview.docsViewerUrl : viewerPreview.embedUrl}
                  title={viewerItem.title}
                  onLoad={() => setStreamStatus('ready')}
                  onError={() => setStreamStatus('error')}
                  style={{ width: '100%', height: '70vh', border: '1px solid #cbd5e1', borderRadius: '12px', background: '#ffffff' }}
                />
              )}

              {viewerPreview.kind === 'empty' && (
                <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                  {t('Media URL not available.', 'मीडिया यूआरएल उपलब्ध नहीं है।')}
                </div>
              )}

              {/* Footer Controls inside Admin Modal */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ fontSize: '12px', color: '#64748b', maxWidth: '580px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {viewerPreview.kind === 'youtube'
                    ? t('Playing inside Admin Panel via privacy-safe youtube-nocookie embed (no redirect).', 'बिना YouTube रीडायरेक्ट के एडमिन पैनल के अंदर ही चल रहा है।')
                    : viewerPreview.originalUrl}
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  {viewerPreview.kind === 'pdf' && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setStreamStatus('loading');
                        setUseDocsFallback((prev) => !prev);
                      }}
                    >
                      {useDocsFallback
                        ? t('Direct PDF Viewer', 'सीधा PDF व्यूअर')
                        : t('Docs Viewer Fallback', 'Docs व्यूअर आज़माएं')}
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setViewerItem(null)}
                  >
                    {t('Close', 'बंद करें')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LawContent;
