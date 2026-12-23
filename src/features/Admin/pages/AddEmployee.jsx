import React, { useState, useRef } from "react";
import api from "@/lib/apiClient";
import { UserRound, WalletCards, Landmark, Files, Check, ArrowLeft, ArrowRight, UploadCloud, FileText, Eye, EyeOff } from "lucide-react";


/* ─────────────────────────────────────────────────────────────
   MODULE-LEVEL CONSTANTS — never re-created on re-render
───────────────────────────────────────────────────────────── */
const STEPS = [
  { id: 1, label: "Personal Info",   Icon: UserRound },
  { id: 2, label: "Salary Details",  Icon: WalletCards },
  { id: 3, label: "Bank Details",    Icon: Landmark },
  { id: 4, label: "Documents",       Icon: Files },
  { id: 5, label: "Review & Submit", Icon: Check },
];

const DOC_TYPES = [
  { key: "aadharCard",          label: "Aadhar Card",           subtitle: "National ID proof",            accept: "image/*,.pdf" },
  { key: "panCard",             label: "PAN Card",              subtitle: "Income Tax PAN",               accept: "image/*,.pdf" },
  { key: "passportPhoto",       label: "Passport Photo",        subtitle: "Recent passport-size photo",   accept: "image/*"      },
  { key: "offerLetter",         label: "Offer Letter",          subtitle: "Signed offer letter",          accept: "image/*,.pdf" },
  { key: "joiningLetter",       label: "Joining Letter",        subtitle: "Employment joining confirmation", accept: "image/*,.pdf" },
  { key: "experienceLetter",    label: "Experience Letter",     subtitle: "Previous employer letter",     accept: "image/*,.pdf" },
  { key: "degreeCertificate",   label: "Degree Certificate",    subtitle: "Highest qualification degree", accept: "image/*,.pdf" },
  { key: "graduationMarksheet", label: "Graduation Marksheet",  subtitle: "UG/PG marks/result",           accept: "image/*,.pdf" },
  { key: "resume",              label: "Resume",                subtitle: "CV or resume",                 accept: "image/*,.pdf" },
];

const OCR_DOCUMENT_TYPES = [
  { value:"AADHAAR", label:"Aadhaar" }, { value:"PAN", label:"PAN" },
  { value:"RESUME", label:"Resume" }, { value:"EDUCATION", label:"Education certificate" },
  { value:"OFFER_LETTER", label:"Offer letter" }, { value:"JOINING_LETTER", label:"Joining letter" },
  { value:"BANK_STATEMENT", label:"Bank statement" }, { value:"BANK_PASSBOOK", label:"Bank passbook" },
  { value:"CANCELLED_CHEQUE", label:"Cancelled cheque" },
];

// All salary amount field keys
const AMOUNT_KEYS = [
  "annualCtc","monthlyGross","basicSalary","hra","specialAllowance",
  "transportAllowance","medicalAllowance","lta","otherAllowance",
  "pfEmployee","pfEmployer","professionalTax","tds","esiEmployee",
  "esiEmployer","otherDeduction","netTakeHome",
];

const COMPONENT_META = [
  { key: "basicSalary",        name: "Basic Salary",        type: "EARNING"   },
  { key: "hra",                name: "HRA",                 type: "EARNING"   },
  { key: "specialAllowance",   name: "Special Allowance",   type: "EARNING"   },
  { key: "transportAllowance", name: "Transport Allowance", type: "EARNING"   },
  { key: "medicalAllowance",   name: "Medical Allowance",   type: "EARNING"   },
  { key: "lta",                name: "LTA",                 type: "EARNING"   },
  { key: "otherAllowance",     name: "Other Allowance",     type: "EARNING"   },
  { key: "pfEmployee",         name: "PF",                  type: "DEDUCTION" },
  { key: "professionalTax",    name: "Professional Tax",    type: "DEDUCTION" },
  { key: "tds",                name: "TDS",                 type: "DEDUCTION" },
  { key: "esiEmployee",        name: "ESI",                 type: "DEDUCTION" },
  { key: "otherDeduction",     name: "Other Deduction",     type: "DEDUCTION" },
];

// toggles: { basicSalary: true, hra: true, pfEmployee: false, ... }
// A component is included if its toggle is ON (regardless of amount).
// Amount defaults to 0 if toggle is ON but no value entered.
const buildSalaryComponents = (salary, toggles = {}) =>
  COMPONENT_META.map((item, index) => {
    const isActive = toggles[item.key] === true;
    const amount = salary[item.key] ? parseFloat(salary[item.key]) : 0;
    return {
      componentKey: item.key,
      componentName: item.name,
      componentType: item.type,
      amount: isActive ? (amount > 0 ? amount : 0) : 0,
      isActive,
      displayOrder: index,
    };
  }).filter((item) => item.isActive);

/* ─────────────────────────────────────────────────────────────
   STYLE TOKENS
───────────────────────────────────────────────────────────── */
const inp = {
  width: "100%", minHeight: 44, padding: "10px 13px", borderRadius: 11,
  border: "1px solid #dbe3ee", background: "#fff", fontSize: 13,
  color: "#0f172a", outline: "none", boxSizing: "border-box",
  fontFamily: "inherit", transition: "border-color 0.16s, box-shadow 0.16s, background 0.16s",
};

/* ─────────────────────────────────────────────────────────────
   MODULE-LEVEL ATOMS
───────────────────────────────────────────────────────────── */
const Label = ({ children, required }) => (
  <label style={{ display:"block", fontSize:10, fontWeight:750, color:"#53657e",
    textTransform:"uppercase", letterSpacing:"0.075em", marginBottom:7 }}>
    {children}{required && <span style={{ color:"#ef4444", marginLeft:3 }}>*</span>}
  </label>
);

const Field = ({ label, required, span, children }) => (
  <div style={span ? { gridColumn:"span 2" } : {}}>
    {label && <Label required={required}>{label}</Label>}
    {children}
  </div>
);

const Inp = ({ label, required, span, ...props }) => (
  <Field label={label} required={required} span={span}>
    <input style={inp} {...props}
      onFocus={e => { e.target.style.borderColor="#ff784f"; e.target.style.boxShadow="0 0 0 3px rgba(255,107,53,.12)"; props.onFocus?.(e); }}
      onBlur={e  => { e.target.style.borderColor="#dbe3ee"; e.target.style.boxShadow="none"; props.onBlur?.(e); }} />
  </Field>
);

const Sel = ({ label, required, span, options, ...props }) => (
  <Field label={label} required={required} span={span}>
    <select style={{ ...inp, cursor:"pointer" }} {...props}
      onFocus={e => { e.target.style.borderColor="#ff784f"; e.target.style.boxShadow="0 0 0 3px rgba(255,107,53,.12)"; props.onFocus?.(e); }}
      onBlur={e  => { e.target.style.borderColor="#dbe3ee"; e.target.style.boxShadow="none"; props.onBlur?.(e); }}>
      <option value="">Select…</option>
      {options.map(o => <option key={o.value??o} value={o.value??o}>{o.label??o}</option>)}
    </select>
  </Field>
);

const G = ({ children, cols=2 }) => (
  <div className="ae-grid" style={{ display:"grid", gridTemplateColumns:`repeat(${cols}, minmax(0, 1fr))`, gap:"14px 16px" }}>
    {children}
  </div>
);

const SectionHead = ({ color, children }) => (
  <p style={{ fontSize:11, fontWeight:800, color, textTransform:"uppercase",
    letterSpacing:"0.08em", margin:"16px 0 10px", paddingLeft:10,
    borderLeft:`3px solid ${color}` }}>
    {children}
  </p>
);

const Banner = ({ color, bg, border, children }) => (
  <div style={{ background:bg, borderRadius:10, padding:"10px 14px",
    border:`1px solid ${border}`, marginBottom:4 }}>
    <p style={{ fontSize:12, color, fontWeight:600, margin:0, lineHeight:1.5 }}>{children}</p>
  </div>
);

const FormSection = ({ title, description, children }) => (
  <section className="ae-subcard">
    <div className="ae-subcard-head">
      <div><h4>{title}</h4>{description && <p>{description}</p>}</div>
    </div>
    {children}
  </section>
);

function PasswordInput({ value, onChange }) {
  const [visible, setVisible] = useState(false);
  const Toggle = visible ? EyeOff : Eye;
  return (
    <Field label="Password" required>
      <div className="ae-password-wrap">
        <input style={{ ...inp, paddingRight:46 }} type={visible ? "text" : "password"}
          value={value || ""} onChange={onChange} autoComplete="new-password" placeholder="At least 8 characters"
          onFocus={e=>{e.target.style.borderColor="#ff784f";e.target.style.boxShadow="0 0 0 3px rgba(255,107,53,.12)";}}
          onBlur={e=>{e.target.style.borderColor="#dbe3ee";e.target.style.boxShadow="none";}} />
        <button type="button" aria-label={visible ? "Hide password" : "Show password"}
          onClick={()=>setVisible(v=>!v)} className="ae-password-toggle"><Toggle size={16}/></button>
      </div>
    </Field>
  );
}

/* ─────────────────────────────────────────────────────────────
   THE DEFINITIVE CURSOR FIX — NumInput
   
   Why cursor jumps in React:
   When a parent component re-renders and passes a new `value`
   prop to an input, React replaces the DOM node's value,
   which resets cursor position to the end.
   
   The only 100% reliable fix:
   Use a LOCAL state inside NumInput itself.
   The field manages its own string value.
   On blur it calls onCommit(value) to report upward.
   
   This way the PARENT never re-renders the input on each
   keystroke — only on blur does the value propagate up.
   The cursor NEVER jumps because React never touches the
   DOM value while the user is typing.
───────────────────────────────────────────────────────────── */
function NumInput({ label, fieldKey, initialValue, onCommit, compact = false }) {
  const [val, setVal] = useState(initialValue || "");

  const handleChange = (e) => {
    // Allow digits and one decimal point only
    const v = e.target.value.replace(/[^0-9.]/g, "").replace(/(\..*?)\./g, "$1");
    setVal(v);
    // Report immediately so parent has the latest value
    onCommit(fieldKey, v);
  };

  const inputEl = (
    <input
      type="text"
      inputMode="decimal"
      autoComplete="off"
      style={{ ...inp, width: compact ? 110 : "100%" }}
      value={val}
      onChange={handleChange}
      placeholder="0.00"
      onFocus={e => e.target.style.borderColor="#ff6b35"}
      onBlur={e  => e.target.style.borderColor="#e2e8f0"}
    />
  );

  if (compact) return inputEl;

  return (
    <Field label={label}>
      {inputEl}
    </Field>
  );
}

/* ─────────────────────────────────────────────────────────────
   TOGGLE ROW — shows a pill toggle + conditional amount input
   Used in StepSalary for each dynamic component.
───────────────────────────────────────────────────────────── */
function ToggleRow({ label, fieldKey, isEarning, isActive, onToggle, initialValue, onCommit }) {
  const color = isEarning ? "#16a34a" : "#dc2626";
  const bg    = isEarning ? "#f0fdf4" : "#fef2f2";
  const activeBorder = isEarning ? "#bbf7d0" : "#fecaca";

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10,
      padding: "10px 14px", borderRadius: 12,
      border: `1.5px solid ${isActive ? activeBorder : "#e2e8f0"}`,
      background: isActive ? bg : "#fafafa",
      transition: "all 0.18s",
    }}>
      {/* Toggle pill */}
      <button
        type="button"
        onClick={() => onToggle(fieldKey)}
        style={{
          flexShrink: 0,
          width: 42, height: 24, borderRadius: 12,
          background: isActive ? color : "#cbd5e1",
          border: "none", cursor: "pointer",
          position: "relative", transition: "background 0.2s",
          padding: 0,
        }}
      >
        <span style={{
          position: "absolute", top: 3, left: isActive ? 21 : 3,
          width: 18, height: 18, borderRadius: "50%",
          background: "#fff", transition: "left 0.2s",
          boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
        }} />
      </button>

      {/* Label */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{
          fontSize: 12, fontWeight: 700, margin: 0,
          color: isActive ? color : "#94a3b8",
        }}>{label}</p>
        {!isActive && (
          <p style={{ fontSize: 10, color: "#cbd5e1", margin: "2px 0 0" }}>Off — not included</p>
        )}
      </div>

      {/* Amount input — only visible when active */}
      {isActive && (
        <NumInput
          key={fieldKey}
          label=""
          fieldKey={fieldKey}
          initialValue={initialValue || ""}
          onCommit={onCommit}
          compact
        />
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   SALARY SLIP PREVIEW  — module-level
   Fetches company SalarySlipSettings once and shows which
   fields WILL appear on the slip (toggle ON + value > 0).
───────────────────────────────────────────────────────────── */
function SlipPreview({ salary }) {
  const tenantCode = localStorage.getItem("tenantCode") || "";
  const [settings, setSettings] = useState(null);
  const fetched = useRef(false);

  React.useEffect(() => {
    if (!tenantCode || fetched.current) return;
    fetched.current = true;
    api.get(`/api/salary-slip-settings/${tenantCode}`)
      .then(res => { if(res.data.success && res.data.data) setSettings(res.data.data); })
      .catch(()=>{});
  }, [tenantCode]);

  const s = settings || {};
  const showAll = !settings;
  const b = (v) => v===true||v==="true";
  const fmt = (v) => "₹"+Number(v||0).toLocaleString("en-IN",{minimumFractionDigits:2});

  const earn = [
    { key:"basicSalary",        label:"Basic Salary",        show:showAll||b(s.showBasicSalary),        val:salary.basicSalary        },
    { key:"hra",                label:"HRA",                 show:showAll||b(s.showHra),                val:salary.hra                },
    { key:"specialAllowance",   label:"Special Allowance",   show:showAll||b(s.showSpecialAllowance),   val:salary.specialAllowance   },
    { key:"transportAllowance", label:"Transport Allowance", show:showAll||b(s.showTransportAllowance), val:salary.transportAllowance },
    { key:"medicalAllowance",   label:"Medical Allowance",   show:showAll||b(s.showMedicalAllowance),   val:salary.medicalAllowance   },
    { key:"otherAllowance",     label:"Other Allowances",    show:showAll||b(s.showOtherAllowances),    val:salary.otherAllowance     },
  ].filter(f=>f.show&&Number(f.val||0)>0);

  const ded = [
    { key:"pfEmployee",      label:"Provident Fund (PF)", show:showAll||b(s.showPfDeduction),    val:salary.pfEmployee      },
    { key:"esiEmployee",     label:"ESI Deduction",       show:showAll||b(s.showEsiDeduction),   val:salary.esiEmployee     },
    { key:"professionalTax", label:"Professional Tax",    show:showAll||b(s.showProfessionalTax),val:salary.professionalTax },
    { key:"tds",             label:"TDS",                 show:showAll||b(s.showTds),            val:salary.tds             },
    { key:"otherDeduction",  label:"Other Deductions",    show:showAll||b(s.showOtherDeductions),val:salary.otherDeduction  },
  ].filter(f=>f.show&&Number(f.val||0)>0);

  if (earn.length===0 && ded.length===0) return null;

  return (
    <div style={{ marginTop:20, borderRadius:14, border:"1.5px solid #e0f2fe",
      background:"#f0f9ff", overflow:"hidden" }}>
      <div style={{ background:"#0284c7", padding:"10px 16px" }}>
        <span style={{ fontSize:11, fontWeight:800, color:"#fff",
          textTransform:"uppercase", letterSpacing:"0.08em" }}>
          📄 Fields that will appear on this employee's salary slip
        </span>
      </div>
      <div style={{ padding:"14px 16px", display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
        <div>
          <p style={{ fontSize:10, fontWeight:800, color:"#16a34a",
            textTransform:"uppercase", letterSpacing:"0.07em", margin:"0 0 8px" }}>
            ✅ Earnings on slip
          </p>
          {earn.map(f=>(
            <div key={f.key} style={{ display:"flex", justifyContent:"space-between",
              padding:"4px 0", borderBottom:"1px solid #dcfce7" }}>
              <span style={{ fontSize:12, color:"#15803d" }}>{f.label}</span>
              <span style={{ fontSize:12, fontWeight:700, color:"#15803d" }}>{fmt(f.val)}</span>
            </div>
          ))}
        </div>
        <div>
          <p style={{ fontSize:10, fontWeight:800, color:"#dc2626",
            textTransform:"uppercase", letterSpacing:"0.07em", margin:"0 0 8px" }}>
            ✅ Deductions on slip
          </p>
          {ded.length>0 ? ded.map(f=>(
            <div key={f.key} style={{ display:"flex", justifyContent:"space-between",
              padding:"4px 0", borderBottom:"1px solid #fecaca" }}>
              <span style={{ fontSize:12, color:"#dc2626" }}>{f.label}</span>
              <span style={{ fontSize:12, fontWeight:700, color:"#dc2626" }}>{fmt(f.val)}</span>
            </div>
          )) : <p style={{ fontSize:11, color:"#94a3b8", margin:0 }}>No deductions entered</p>}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   STEP 1 — PERSONAL INFO
   Defined at module level — React never remounts it.
═══════════════════════════════════════════════════════════ */
function OcrAssist({ onApply, documentTypes = OCR_DOCUMENT_TYPES }) {
  const inputRef = useRef(null);
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [dragging, setDragging] = useState(false);

  const addFiles = selected => {
    const files = Array.from(selected || []);
    const invalid = files.find(file => file.size > 10 * 1024 * 1024 || !/\.(jpe?g|png|pdf)$/i.test(file.name));
    if (invalid) { setMessage(invalid.size > 10 * 1024 * 1024 ? `${invalid.name} is over 10 MB.` : `${invalid.name} is not a JPG, PNG, or PDF.`); return; }
    setItems(current => [...current, ...files.map(file => ({ id:`${Date.now()}-${Math.random()}`, file, documentType:"", fields:null, status:"ready", error:"", applied:false }))]);
    setMessage("");
  };
  const updateItem = (id, changes) => setItems(current => current.map(item => item.id === id ? { ...item, ...changes } : item));
  const scanAll = async () => {
    if (!items.length) { setMessage("Add a document to scan."); return; }
    if (items.some(item => !item.documentType)) { setMessage("Choose a type for each document before scanning."); return; }
    const pending = items.filter(item => item.status !== "scanned");
    if (!pending.length) { setMessage("All selected documents have been scanned."); return; }
    setBusy(true); setMessage("");
    for (const item of pending) {
      updateItem(item.id, { status:"scanning", error:"", fields:null, applied:false });
      const body = new FormData(); body.append("file", item.file); body.append("documentType", item.documentType);
      try {
        const response = await api.post("/api/admin/employee-registration/ocr", body, { timeout:120000 });
        const fields = response.data?.data;
        if (!response.data?.success || !fields || !Object.keys(fields).length) throw new Error(response.data?.message || "No readable fields found.");
        updateItem(item.id, { fields, status:"scanned" });
      } catch (error) {
        updateItem(item.id, { status:"error", error:error.response?.data?.message || error.message || "Could not scan this document." });
      }
    }
    setBusy(false);
  };

  const labels = { fullName:"Full name", email:"Email", mobile:"Mobile", dob:"Date of birth", joiningDate:"Joining date", gender:"Gender", panNumber:"PAN number", documentNumber:"Document number", employeeId:"Employee ID", department:"Department", position:"Position / designation", annualCtc:"Annual CTC", monthlyGross:"Monthly gross", bankName:"Bank name", accountHolderName:"Account holder", accountNumber:"Account number", ifscCode:"IFSC", branchName:"Branch", accountType:"Account type", micrCode:"MICR", swiftCode:"SWIFT" };
  return (
    <div className={`ae-ocr-card${dragging ? " is-dragging" : ""}`}>
      <div className="ae-ocr-title-row">
        <span className="ae-ocr-icon"><UploadCloud size={19}/></span>
        <div><div className="ae-ocr-title">Document scan</div>
          <div className="ae-ocr-description">Available on every step. Choose the correct type for each file before scanning.</div></div>
      </div>
      <div className="ae-ocr-controls">
        <input ref={inputRef} aria-label="OCR documents" type="file" multiple accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
          onChange={e=>{addFiles(e.target.files);e.target.value="";}} style={{ display:"none" }} />
        <button type="button" className="ae-dropzone" onClick={()=>inputRef.current?.click()}
          onDragOver={e=>{e.preventDefault();setDragging(true);}}
          onDragLeave={()=>setDragging(false)}
          onDrop={e=>{e.preventDefault();setDragging(false);addFiles(e.dataTransfer.files);}}>
          <span className="ae-drop-icon"><FileText size={17}/></span>
          <span className="ae-drop-copy"><strong>{items.length ? `${items.length} documents selected` : "Choose or drop multiple documents"}</strong>
            <small>JPG, JPEG, PNG, or PDF · up to 10 MB each</small></span>
          <span className="ae-browse">Browse</span>
        </button>
        <button type="button" className="ae-scan-button" disabled={busy || !items.length || items.some(item=>!item.documentType) || !items.some(item=>item.status!=="scanned")} onClick={scanAll}>
          {busy ? <><span className="ae-spinner"/> Scanning</> : <><UploadCloud size={16}/> Scan documents</>}
        </button>
      </div>
      {items.map(item=><div key={item.id} style={{marginTop:9,padding:"10px 12px",border:"1px solid #e5eaf1",borderRadius:10,background:"#fff"}}>
        <div className="ae-ocr-item-row">
          <div style={{minWidth:0,fontSize:11,color:"#334155",fontWeight:700,overflowWrap:"anywhere"}}>{item.file.name}<div style={{fontSize:10,color:"#94a3b8",fontWeight:500}}>{(item.file.size/1024).toFixed(0)} KB · {item.status}</div></div>
          <select aria-label={`Type for ${item.file.name}`} value={item.documentType} disabled={busy} onChange={e=>updateItem(item.id,{documentType:e.target.value,fields:null,status:"ready",error:"",applied:false})} style={{...inp,background:"#fff"}}>
            <option value="">Choose document type</option>{documentTypes.map(type=><option key={type.value} value={type.value}>{type.label}</option>)}
          </select>
          <button type="button" disabled={busy} onClick={()=>setItems(current=>current.filter(row=>row.id!==item.id))} style={{border:"1px solid #fecaca",borderRadius:8,padding:"7px 10px",background:"#fff7f5",color:"#b91c1c",cursor:"pointer",fontSize:11}}>Remove</button>
        </div>
        {item.error && <p role="alert" style={{margin:"7px 0 0",fontSize:11,color:"#b91c1c"}}>{item.error}</p>}
        {item.fields && <div className="ae-ocr-result" style={{marginTop:9,paddingTop:9,borderTop:"1px solid #e8edf3"}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:7}}>{Object.entries(item.fields).map(([key,value])=><div key={key} style={{fontSize:11,color:"#475569",overflowWrap:"anywhere"}}><b>{labels[key]||key}:</b> {value}</div>)}</div>
          <button type="button" disabled={item.applied} onClick={()=>{onApply(item.fields,item.file,item.documentType);updateItem(item.id,{applied:true});}} style={{marginTop:9,border:"1px solid #fdba74",borderRadius:8,padding:"7px 11px",background:item.applied?"#f0fdf4":"#fff",color:item.applied?"#15803d":"#9a3412",fontWeight:700,cursor:item.applied?"default":"pointer"}}>{item.applied?"Applied to form":"Apply reviewed fields"}</button>
        </div>}
      </div>)}
      {message && <p role="status" style={{margin:"8px 0 0",fontSize:11,color:"#b45309"}}>{message}</p>}
    </div>
  );
}

function StepPersonal({ data, onChange, managers = [], canCreateAdmin = false }) {
  const set = (k,v) => onChange({...data,[k]:v});
  return (
    <div className="ae-step-content">
      <div className="ae-step-intro"><span className="ae-step-kicker">STEP 01 · EMPLOYEE PROFILE</span>
        <h3>Personal information</h3></div>
      <FormSection title="Personal details" description="Identity and contact information">
      <G>
        <Inp label="Full Name"              required value={data.fullName    ||""} onChange={e=>set("fullName",    e.target.value)} placeholder="John Doe" />
        <Inp label="Email"                  required type="email" value={data.email||""} onChange={e=>set("email",e.target.value)} placeholder="john@company.com" />
        <PasswordInput value={data.password} onChange={e=>set("password",e.target.value)} />
        <Inp label="Mobile Number"          value={data.mobile     ||""} onChange={e=>set("mobile",     e.target.value)} placeholder="+91 9876543210" />
        <Inp label="Employee ID"            value={data.employeeId ||""} onChange={e=>set("employeeId", e.target.value)} placeholder="EMP001" />
        <Inp label="Date of Birth"          type="date" value={data.dob||""} onChange={e=>set("dob",e.target.value)} />
        <Sel label="Gender" value={data.gender||""} onChange={e=>set("gender",e.target.value)}
          options={["Female","Male","Transgender","Non-binary","Prefer not to say"]} />
      </G>
      </FormSection>
      <FormSection title="Employment details" description="Team, role, and reporting structure">
      <G>
        <Inp label="Joining Date"           type="date" value={data.joiningDate||""} onChange={e=>set("joiningDate",e.target.value)} />
        <Sel label="Department" value={data.department||""} onChange={e=>set("department",e.target.value)}
          options={["Engineering","HR","Finance","Marketing","Operations","Sales","Legal","Design","Product","IT","Admin"]} />
        <Inp label="Position / Designation" value={data.position||""} onChange={e=>set("position",e.target.value)} placeholder="Software Engineer" />
        <Sel label="Reporting Manager" value={data.reportingManagerId||""} onChange={e=>set("reportingManagerId",e.target.value)}
          options={[{value:"",label:"No manager assigned"},...managers.map(m=>({value:String(m.id),label:`${m.fullName||m.name||"Employee"}${m.employeeId?` · ${m.employeeId}`:""}`}))]} />
        <Sel label="Role" value={data.role||"EMPLOYEE"} onChange={e=>set("role",e.target.value)}
          options={[{value:"EMPLOYEE",label:"Employee"},...(canCreateAdmin ? [{value:"ADMIN",label:"Admin"}] : [])]} />
      </G>
      </FormSection>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   STEP 2 — SALARY DETAILS
   
   DEFINITIVE CURSOR FIX:
   - Component defined at MODULE LEVEL (not inside AddEmployee)
   - Each NumInput manages its OWN local state
   - onCommit only updates the parent's salary object — it does NOT
     cause StepSalary to re-render because salary is a ref in parent
   - The select/text fields use normal controlled state via onMeta
═══════════════════════════════════════════════════════════ */
function StepSalary({ salary, onCommit, meta, onMeta, toggles, onToggle }) {
  const earnings    = COMPONENT_META.filter(c => c.type === "EARNING");
  const deductions  = COMPONENT_META.filter(c => c.type === "DEDUCTION");
  const activeCount = COMPONENT_META.filter(c => toggles[c.key]).length;

  return (
    <div className="ae-step-content">
      <div className="ae-step-intro"><span className="ae-step-kicker">STEP 02 · COMPENSATION</span>
        <h3>Salary details</h3><p>Set the employee’s pay structure and statutory details. Salary setup can be completed later.</p></div>
      <Banner color="#c2410c" bg="#fff7ed" border="#fed7aa">
        💡 Toggle each component ON/OFF to control what appears on this employee's payslip.
        Enter the monthly amount (₹) for each active component.
        <strong> {activeCount} component{activeCount !== 1 ? "s" : ""} active.</strong>
      </Banner>

      <SectionHead color="#64748b">CTC Overview</SectionHead>
      <G>
        <NumInput key="annualCtc"    label="Annual CTC (₹)"    fieldKey="annualCtc"    initialValue={salary.annualCtc   ||""} onCommit={onCommit} />
        <NumInput key="monthlyGross" label="Monthly Gross (₹)" fieldKey="monthlyGross" initialValue={salary.monthlyGross||""} onCommit={onCommit} />
      </G>

      <SectionHead color="#16a34a">
        Earnings ({earnings.filter(c => toggles[c.key]).length} active)
      </SectionHead>
      <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
        {earnings.map(c => (
          <ToggleRow
            key={c.key}
            label={c.name}
            fieldKey={c.key}
            isEarning
            isActive={!!toggles[c.key]}
            onToggle={onToggle}
            initialValue={salary[c.key] || ""}
            onCommit={onCommit}
          />
        ))}
      </div>

      <SectionHead color="#ef4444">
        Deductions ({deductions.filter(c => toggles[c.key]).length} active)
      </SectionHead>
      <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
        {deductions.map(c => (
          <ToggleRow
            key={c.key}
            label={c.name}
            fieldKey={c.key}
            isEarning={false}
            isActive={!!toggles[c.key]}
            onToggle={onToggle}
            initialValue={salary[c.key] || ""}
            onCommit={onCommit}
          />
        ))}
      </div>

      <SectionHead color="#6366f1">Net & Pay Info</SectionHead>
      <G>
        <NumInput key="netTakeHome" label="Net Take-Home (₹)" fieldKey="netTakeHome" initialValue={salary.netTakeHome||""} onCommit={onCommit} />
        <Sel label="Pay Cycle" value={meta.payCycle||"MONTHLY"} onChange={e=>onMeta("payCycle",e.target.value)}
          options={[{value:"MONTHLY",label:"Monthly"},{value:"BI_WEEKLY",label:"Bi-Weekly"},{value:"WEEKLY",label:"Weekly"}]} />
        <Sel label="Salary Mode" value={meta.salaryMode||"BANK_TRANSFER"} onChange={e=>onMeta("salaryMode",e.target.value)}
          options={[{value:"BANK_TRANSFER",label:"Bank Transfer"},{value:"CASH",label:"Cash"},{value:"CHEQUE",label:"Cheque"}]} />
        <Inp label="Effective From" type="date" value={meta.effectiveFrom||""} onChange={e=>onMeta("effectiveFrom",e.target.value)} />
        <Inp label="Salary Grade"   value={meta.salaryGrade||""} onChange={e=>onMeta("salaryGrade",e.target.value)} placeholder="L4" />
        <Inp label="Pay Band"       value={meta.payBand||""}     onChange={e=>onMeta("payBand",    e.target.value)} placeholder="Band 3" />
      </G>

      <SectionHead color="#64748b">Statutory IDs</SectionHead>
      <G>
        <Inp label="PF UAN"     value={meta.pfUan    ||""} onChange={e=>onMeta("pfUan",    e.target.value)} placeholder="100123456789" />
        <Inp label="ESI Number" value={meta.esiNumber||""} onChange={e=>onMeta("esiNumber",e.target.value)} placeholder="31-00-123456-000-0001" />
        <Inp label="PAN Number" value={meta.panNumber||""} onChange={e=>onMeta("panNumber",e.target.value)} placeholder="ABCDE1234F" />
        <Field label="Remarks" span>
          <textarea value={meta.remarks||""} onChange={e=>onMeta("remarks",e.target.value)}
            placeholder="Any notes about this salary structure…"
            style={{ ...inp, minHeight:64, resize:"vertical" }} />
        </Field>
      </G>

      <SlipPreview salary={salary} />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   STEP 3 — BANK DETAILS
═══════════════════════════════════════════════════════════ */
function StepBank({ data, onChange }) {
  const set = (k,v) => onChange({...data,[k]:v});
  const [preview, setPreview] = useState(null);
  const isPdf = data.proofFile?.type==="application/pdf";

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    set("proofFile", file);
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    } else { setPreview(null); }
  };

  return (
    <div className="ae-step-content">
      <div className="ae-step-intro"><span className="ae-step-kicker">STEP 03 · PAYROLL DESTINATION</span>
        <h3>Bank details</h3><p>Add a verified account for payroll and attach proof if available.</p></div>
      <Banner color="#0369a1" bg="#eff6ff" border="#bfdbfe">
        💡 Bank proof is uploaded to Cloudinary — tenant-isolated.
      </Banner>
      <FormSection title="Account information" description="Details must match the employee’s bank account">
      <G>
        <Inp label="Bank Name"           required value={data.bankName            ||""} onChange={e=>set("bankName",            e.target.value)} placeholder="State Bank of India" />
        <Inp label="Account Holder Name" required value={data.accountHolderName  ||""} onChange={e=>set("accountHolderName",  e.target.value)} placeholder="John Doe" />
        <Inp label="Account Number"      required value={data.accountNumber       ||""} onChange={e=>set("accountNumber",       e.target.value)} placeholder="Account number" />
        <Inp label="Confirm Account No." required value={data.confirmAccountNumber||""} onChange={e=>set("confirmAccountNumber",e.target.value)} placeholder="Re-enter" />
        <Inp label="IFSC Code"           required value={data.ifscCode            ||""} onChange={e=>set("ifscCode",e.target.value.toUpperCase())} placeholder="SBIN0001234" />
        <Inp label="Branch Name"  value={data.branchName ||""} onChange={e=>set("branchName", e.target.value)} placeholder="Koramangala Branch" />
        <Sel label="Account Type" value={data.accountType||"SAVINGS"} onChange={e=>set("accountType",e.target.value)}
          options={[{value:"SAVINGS",label:"Savings"},{value:"CURRENT",label:"Current"},{value:"SALARY",label:"Salary"}]} />
        <Inp label="MICR Code"  value={data.micrCode ||""} onChange={e=>set("micrCode", e.target.value)} placeholder="560002094" />
        <Inp label="SWIFT Code" value={data.swiftCode||""} onChange={e=>set("swiftCode",e.target.value)} placeholder="SBININBB" />
      </G>
      <Field label="Branch Address" span>
        <textarea value={data.branchAddress||""} onChange={e=>set("branchAddress",e.target.value)}
          placeholder="Full branch address…" style={{ ...inp, minHeight:56, resize:"vertical" }} />
      </Field>
      </FormSection>
      <FormSection title="Proof document" description="Optional supporting document">
      <G>
        <Sel label="Document Type" value={data.proofDocumentType||"CANCELLED_CHEQUE"} onChange={e=>set("proofDocumentType",e.target.value)}
          options={[{value:"CANCELLED_CHEQUE",label:"Cancelled Cheque"},{value:"PASSBOOK",label:"Bank Passbook"},{value:"BANK_STATEMENT",label:"Bank Statement"}]} />
        <Field label="Upload File">
          <label style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 14px",
            borderRadius:10, border:"1.5px dashed #e2e8f0", background:"#f8fafc",
            cursor:"pointer", fontSize:13, color:"#64748b" }}>
            📎 {data.proofFile ? data.proofFile.name : "Choose image or PDF…"}
            <input type="file" accept="image/*,.pdf" onChange={handleFile} style={{ display:"none" }} />
          </label>
        </Field>
      </G>
      {data.proofFile && (
        <div style={{ marginTop:8, padding:"10px 14px", background:"#f0fdf4", borderRadius:10, border:"1px solid #bbf7d0" }}>
          <p style={{ fontSize:11, color:"#15803d", fontWeight:700, margin:"0 0 6px" }}>
            ✅ {data.proofFile.name} ({(data.proofFile.size/1024).toFixed(1)} KB)
          </p>
          {preview && <img src={preview} alt="Preview" style={{ maxWidth:200, borderRadius:8, border:"1px solid #e2e8f0" }} />}
          {isPdf && <p style={{ fontSize:11, color:"#64748b", margin:0 }}>PDF — will upload to Cloudinary.</p>}
        </div>
      )}
      </FormSection>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   STEP 4 — DOCUMENTS
═══════════════════════════════════════════════════════════ */
const SVG_UP  = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`;
const SVG_DEL = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
const SVG_EYE = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;

function DocCard({ docMeta, fileEntry, onUpload, onRemove }) {
  const inputRef = useRef();
  const uploaded = !!fileEntry;
  const isPdf    = fileEntry?.file?.type==="application/pdf";

  const handleChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    if (fileEntry?.url) URL.revokeObjectURL(fileEntry.url);
    onUpload({ file, url, uploadedAt: new Date().toISOString() });
    e.target.value = "";
  };

  return (
    <div className="ae-document-row" style={{ display:"flex", alignItems:"center", gap:14, padding:"12px 14px",
      borderRadius:12, border:uploaded?"1.5px solid #bbf7d0":"1.5px solid #f1f5f9",
      background:uploaded?"#f0fdf4":"#fafafa", transition:"all 0.2s" }}>
      <div style={{ width:40, height:40, borderRadius:9, flexShrink:0, overflow:"hidden",
        border:"1.5px solid #e2e8f0", background:uploaded?"#dcfce7":"#f1f5f9",
        display:"flex", alignItems:"center", justifyContent:"center" }}>
        {uploaded&&!isPdf&&fileEntry.url
          ? <img src={fileEntry.url} alt="" style={{ width:"100%",height:"100%",objectFit:"cover" }} />
          : <span style={{ fontSize:16 }}>{uploaded&&isPdf?"📄":"📎"}</span>}
      </div>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:2 }}>
          <span style={{ fontSize:13, fontWeight:700, color:"#0f172a" }}>{docMeta.label}</span>
          {uploaded && <span style={{ fontSize:10, fontWeight:700, color:"#15803d", background:"#dcfce7", borderRadius:20, padding:"2px 7px" }}>✓ Selected</span>}
        </div>
        <div style={{ fontSize:11, color:"#94a3b8" }}>
          {uploaded ? `${fileEntry.file.name} · ${(fileEntry.file.size/1024).toFixed(1)} KB` : docMeta.subtitle}
        </div>
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:6, flexShrink:0 }}>
        {uploaded ? (
          <>
            <button title="View" onClick={()=>window.open(fileEntry.url,"_blank")}
              style={{ width:30,height:30,borderRadius:8,border:"1px solid #c7d2fe",background:"#eef2ff",color:"#4f46e5",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}
              dangerouslySetInnerHTML={{ __html:SVG_EYE }} />
            <button title="Re-upload" onClick={()=>inputRef.current.click()}
              style={{ width:30,height:30,borderRadius:8,border:"1px solid #bbf7d0",background:"#dcfce7",color:"#16a34a",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}
              dangerouslySetInnerHTML={{ __html:SVG_UP }} />
            <button title="Remove" onClick={onRemove}
              style={{ width:30,height:30,borderRadius:8,border:"1px solid #fecaca",background:"#fef2f2",color:"#dc2626",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}
              dangerouslySetInnerHTML={{ __html:SVG_DEL }} />
          </>
        ) : (
          <button onClick={()=>inputRef.current.click()}
            style={{ display:"flex",alignItems:"center",gap:6,padding:"7px 14px",borderRadius:9,border:"none",
              background:"linear-gradient(135deg,#ff6b35,#f97316)",color:"#fff",fontSize:12,fontWeight:700,
              cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap" }}>
            <span dangerouslySetInnerHTML={{ __html:SVG_UP }} /> Upload
          </button>
        )}
        <input ref={inputRef} type="file" accept={docMeta.accept} onChange={handleChange} style={{ display:"none" }} />
      </div>
    </div>
  );
}

function StepDocuments({ data, onChange }) {
  const isFile = value => typeof File !== "undefined" && value instanceof File;
  const [fileEntries, setFileEntries] = useState(() => Object.fromEntries(
    Object.entries(data).filter(([, file]) => isFile(file)).map(([key, file]) => [key, {
      file, url: file.type?.startsWith("image/") ? URL.createObjectURL(file) : null,
      uploadedAt: new Date().toISOString(),
    }])
  ));
  const currentEntries = useRef(fileEntries);
  React.useEffect(() => { currentEntries.current = fileEntries; }, [fileEntries]);
  React.useEffect(() => {
    setFileEntries(current => {
      let changed = false;
      const next = { ...current };
      DOC_TYPES.forEach(({ key }) => {
        const incoming = data[key];
        if (isFile(incoming) && next[key]?.file !== incoming) {
          if (next[key]?.url) URL.revokeObjectURL(next[key].url);
          next[key] = { file: incoming, url: incoming.type?.startsWith("image/") ? URL.createObjectURL(incoming) : null, uploadedAt: new Date().toISOString() };
          changed = true;
        }
      });
      return changed ? next : current;
    });
  }, [data]);
  React.useEffect(() => () => {
    Object.values(currentEntries.current).forEach(entry => { if (entry?.url) URL.revokeObjectURL(entry.url); });
  }, []);

  const handleUpload = (key, entry) => {
    const next = { ...fileEntries, [key]: entry };
    setFileEntries(next);
    const flat = {};
    Object.entries(next).forEach(([k,v]) => { flat[k] = v?.file??null; });
    onChange({ ...data, ...flat });
  };

  const handleRemove = (key) => {
    if (fileEntries[key]?.url) URL.revokeObjectURL(fileEntries[key].url);
    const next = { ...fileEntries }; delete next[key];
    setFileEntries(next);
    onChange({ ...data, [key]: null });
  };

  const uploaded = Object.keys(fileEntries).length;

  return (
    <div className="ae-step-content">
      <div className="ae-step-intro"><span className="ae-step-kicker">STEP 04 · FILES & VERIFICATION</span>
        <h3>Employee documents</h3><p>Upload identity, qualification, and employment documents for the employee record.</p></div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <h3 style={{ fontSize:15, fontWeight:800, color:"#0f172a", margin:0 }}>Upload Documents</h3>
        <span style={{ fontSize:12, fontWeight:600, color:"#64748b" }}>{uploaded} / {DOC_TYPES.length} selected</span>
      </div>
      <div style={{ height:5, background:"#f1f5f9", borderRadius:99, overflow:"hidden" }}>
        <div style={{ height:"100%", borderRadius:99, background:"linear-gradient(90deg,#ff6b35,#16a34a)",
          width:`${(uploaded/DOC_TYPES.length)*100}%`, transition:"width 0.4s ease" }} />
      </div>
      <Banner color="#15803d" bg="#f0fdf4" border="#bbf7d0">
        ✅ All documents optional — employee can upload from their dashboard. Stored on Cloudinary CDN, tenant-isolated.
      </Banner>
      {DOC_TYPES.map(docMeta => (
        <DocCard key={docMeta.key} docMeta={docMeta}
          fileEntry={fileEntries[docMeta.key]||null}
          onUpload={entry=>handleUpload(docMeta.key,entry)}
          onRemove={()=>handleRemove(docMeta.key)} />
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   STEP 5 — REVIEW
═══════════════════════════════════════════════════════════ */
function StepReview({ personal, salary, meta, bank, docs }) {
  const Row = ({ label, value }) => (
    <div style={{ display:"flex", justifyContent:"space-between", padding:"6px 0", borderBottom:"1px solid #f8fafc" }}>
      <span style={{ fontSize:12, color:"#94a3b8", fontWeight:600 }}>{label}</span>
      <span style={{ fontSize:13, color:"#0f172a", fontWeight:500 }}>{value||"—"}</span>
    </div>
  );
  const Section = ({ title, color="#475569", children }) => (
    <div style={{ background:"#f8fafc", borderRadius:12, padding:"14px 16px", border:"1px solid #f1f5f9" }}>
      <p style={{ fontSize:11, fontWeight:800, color, textTransform:"uppercase",
        letterSpacing:"0.07em", margin:"0 0 10px", paddingLeft:8,
        borderLeft:`3px solid ${color}` }}>{title}</p>
      {children}
    </div>
  );
  const fmt = (v) => v&&Number(v)>0 ? `₹ ${Number(v).toLocaleString()}` : "Not set";
  const docCount = DOC_TYPES.filter(d=>docs[d.key]).length;

  return (
    <div className="ae-step-content ae-review-grid">
      <div className="ae-step-intro ae-review-heading"><span className="ae-step-kicker">STEP 05 · FINAL CHECK</span>
        <h3>Review & submit</h3><p>Confirm the details before creating the employee record.</p></div>
      <Banner color="#0369a1" bg="#eff6ff" border="#bfdbfe">
        ℹ Review all details. Each section saves independently.
      </Banner>
      <Section title="Personal Info" color="#ff6b35">
        <Row label="Name"        value={personal.fullName} />
        <Row label="Email"       value={personal.email} />
        <Row label="Mobile"      value={personal.mobile} />
        <Row label="Employee ID" value={personal.employeeId} />
        <Row label="Date of birth" value={personal.dob} />
        <Row label="Gender"      value={personal.gender} />
        <Row label="Department"  value={personal.department} />
        <Row label="Position"    value={personal.position} />
        <Row label="Role"        value={personal.role||"EMPLOYEE"} />
        <Row label="Joining"     value={personal.joiningDate} />
        <Row label="Reporting manager ID" value={personal.reportingManagerId} />
      </Section>
      <Section title="Salary" color="#16a34a">
        <Row label="Annual CTC"    value={fmt(salary.annualCtc)} />
        <Row label="Monthly Gross" value={fmt(salary.monthlyGross)} />
        <Row label="Basic Salary"  value={fmt(salary.basicSalary)} />
        <Row label="HRA"           value={fmt(salary.hra)} />
        <Row label="Special Allowance" value={fmt(salary.specialAllowance)} />
        <Row label="Transport Allowance" value={fmt(salary.transportAllowance)} />
        <Row label="Medical Allowance" value={fmt(salary.medicalAllowance)} />
        <Row label="LTA" value={fmt(salary.lta)} />
        <Row label="Other Allowance" value={fmt(salary.otherAllowance)} />
        <Row label="PF (Employee)" value={fmt(salary.pfEmployee)} />
        <Row label="PF (Employer)" value={fmt(salary.pfEmployer)} />
        <Row label="Professional Tax" value={fmt(salary.professionalTax)} />
        <Row label="TDS" value={fmt(salary.tds)} />
        <Row label="ESI (Employee)" value={fmt(salary.esiEmployee)} />
        <Row label="ESI (Employer)" value={fmt(salary.esiEmployer)} />
        <Row label="Other Deduction" value={fmt(salary.otherDeduction)} />
        <Row label="Net Take-Home" value={fmt(salary.netTakeHome)} />
        <Row label="Pay Cycle"     value={meta.payCycle||"MONTHLY"} />
        <Row label="Salary Mode" value={meta.salaryMode||"BANK_TRANSFER"} />
        <Row label="Effective From" value={meta.effectiveFrom} />
        <Row label="Salary Grade" value={meta.salaryGrade} />
        <Row label="Pay Band" value={meta.payBand} />
        <Row label="PF UAN" value={meta.pfUan} />
        <Row label="ESI Number" value={meta.esiNumber} />
        <Row label="PAN Number" value={meta.panNumber} />
        <Row label="Remarks" value={meta.remarks} />
      </Section>
      <Section title="Bank Details" color="#0284c7">
        <Row label="Bank"        value={bank.bankName} />
        <Row label="Account holder" value={bank.accountHolderName} />
        <Row label="Account No." value={bank.accountNumber?"••••"+(bank.accountNumber||"").slice(-4):"Not set"} />
        <Row label="IFSC"        value={bank.ifscCode} />
        <Row label="Branch" value={bank.branchName} />
        <Row label="Branch address" value={bank.branchAddress} />
        <Row label="Account type" value={bank.accountType} />
        <Row label="MICR" value={bank.micrCode} />
        <Row label="SWIFT" value={bank.swiftCode} />
        <Row label="Proof type" value={bank.proofDocumentType} />
        <Row label="Proof File"  value={bank.proofFile?`${bank.proofFile.name} ✅`:"Not uploaded"} />
      </Section>
      <Section title="Documents" color="#7c3aed">
        <Row label="Files Selected" value={`${docCount} / ${DOC_TYPES.length}`} />
        {DOC_TYPES.filter(d=>docs[d.key]).map(d=>(
          <Row key={d.key} label={d.label} value={`${docs[d.key].name} ✅`} />
        ))}
      </Section>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   MAIN — AddEmployee
═══════════════════════════════════════════════════════════ */
export default function AddEmployee({ navigateTo }) {
  const tenantCode = localStorage.getItem("tenantCode") || "";
  const companyId  = localStorage.getItem("companyId")  || "";
  const currentRole = (localStorage.getItem("role") || "").toUpperCase().replace(/^ROLE_/, "");
  const canCreateAdmin = ["GLOBAL_ADMIN", "SUPER_ADMIN", "COMPANY_ADMIN"].includes(currentRole);
  const employeeListPage = currentRole === "GLOBAL_ADMIN" ? "ga_users" : currentRole === "SUPER_ADMIN" ? "sa_team" : "ad_team";

  const [step,    setStep]    = useState(1);
  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState(false);
  const [activationSent, setActivationSent] = useState(false);
  const [logs,    setLogs]    = useState([]);
  const [managers, setManagers] = useState([]);

  React.useEffect(() => {
    if (!tenantCode) return;
    api.get("/api/users/tenant/employees")
      .then(res => setManagers(res.data?.data ?? []))
      .catch(() => setManagers([]));
  }, [tenantCode]);

  const [personal, setPersonal] = useState({
    fullName:"", email:"", password:"", mobile:"", gender:"",
    employeeId:"", dob:"", joiningDate:"", department:"", position:"", role:"EMPLOYEE",
  });

  // salary: plain object, updated via onCommit from NumInput
  // Stored in a ref so that NumInput's onCommit call does NOT
  // trigger a re-render of StepSalary (which would lose focus)
  const salaryRef = useRef({});
  // salaryDisplay is ONLY used in Step 5 review — updated when user navigates to step 5
  const [salaryDisplay, setSalaryDisplay] = useState({});

  const [meta, setMeta] = useState({
    payCycle:"MONTHLY", salaryMode:"BANK_TRANSFER", effectiveFrom:"",
    remarks:"", pfUan:"", esiNumber:"", panNumber:"", salaryGrade:"", payBand:"",
  });

  const handleMetaChange = (k,v) => setMeta(prev => ({...prev,[k]:v}));

  // onCommit: NumInput calls this on every change.
  // We update only the ref — NO state update — so StepSalary does NOT re-render.
  // This is why the cursor never jumps.
  const handleCommit = (key, value) => {
    salaryRef.current[key] = value;
  };

  // componentToggles: tracks which salary components are enabled (isActive).
  // Default: basic + HRA + PF on; rest off. User can toggle any time.
  const [componentToggles, setComponentToggles] = useState(() => {
    const defaults = {};
    COMPONENT_META.forEach(c => { defaults[c.key] = false; });
    defaults.basicSalary = true;
    defaults.hra         = true;
    defaults.pfEmployee  = true;
    return defaults;
  });

  const handleToggle = (key) => {
    setComponentToggles(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const [bank, setBank] = useState({});
  const [docs, setDocs] = useState({});

  const addLog = (msg, ok=true) => setLogs(prev => [...prev, {msg,ok}]);

  const validate = (targetStep = step) => {
    if (targetStep===1) {
      if (!personal.fullName.trim())                          return "Full name is required";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personal.email.trim())) return "Enter a valid email address";
      if (!personal.password||personal.password.length < 8)  return "Password must be at least 8 characters";
      if (personal.dob && personal.dob > new Date().toISOString().slice(0,10)) return "Date of birth cannot be in the future";
      if (personal.role === "ADMIN" && !canCreateAdmin) return "Your role cannot create an Admin account";
    }
    if (targetStep===3 && [bank.bankName, bank.accountHolderName, bank.accountNumber, bank.ifscCode].some(value => String(value || "").trim())) {
      if (![bank.bankName, bank.accountHolderName, bank.accountNumber, bank.ifscCode].every(value => String(value || "").trim()))
        return "Complete the bank name, account holder, account number, and IFSC code, or leave bank details empty.";
      if (bank.accountNumber&&bank.confirmAccountNumber&&
          bank.accountNumber!==bank.confirmAccountNumber)     return "Account numbers do not match";
      if (!bank.confirmAccountNumber) return "Confirm the bank account number.";
      if (!/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/.test(bank.ifscCode.trim())) return "Enter a valid 11-character IFSC code.";
    }
    return null;
  };

  const applyOcrFields = (fields, sourceFile, documentType) => {
    setPersonal(current => ({
      ...current,
      ...(fields.fullName ? { fullName: fields.fullName } : {}),
      ...(fields.email ? { email: fields.email } : {}),
      ...(fields.mobile ? { mobile: fields.mobile } : {}),
      ...(fields.dob ? { dob: fields.dob } : {}),
      ...(fields.gender ? { gender: fields.gender } : {}),
      ...(fields.employeeId ? { employeeId: fields.employeeId } : {}),
      ...(fields.joiningDate ? { joiningDate: fields.joiningDate } : {}),
      ...(fields.department ? { department: fields.department } : {}),
      ...(fields.position ? { position: fields.position } : {}),
    }));
    if (fields.panNumber) setMeta(current => ({ ...current, panNumber: fields.panNumber }));
    if (fields.annualCtc || fields.monthlyGross) {
      const salaryFields = { ...(fields.annualCtc ? { annualCtc: fields.annualCtc } : {}), ...(fields.monthlyGross ? { monthlyGross: fields.monthlyGross } : {}) };
      salaryRef.current = { ...salaryRef.current, ...salaryFields };
      setSalaryDisplay(current => ({ ...current, ...salaryFields }));
    }
    if (["BANK_STATEMENT", "BANK_PASSBOOK", "CANCELLED_CHEQUE"].includes(documentType)) {
      const bankFields = {};
      ["bankName", "accountHolderName", "accountNumber", "ifscCode", "branchName", "accountType", "micrCode", "swiftCode"].forEach(key => {
        if (fields[key]) bankFields[key] = fields[key];
      });
      setBank(current => ({ ...current, ...bankFields,
        ...(fields.accountNumber ? { confirmAccountNumber: fields.accountNumber } : {}),
        ...(sourceFile ? { proofFile: sourceFile } : {}),
        proofDocumentType: ({ BANK_STATEMENT:"BANK_STATEMENT", BANK_PASSBOOK:"PASSBOOK", CANCELLED_CHEQUE:"CANCELLED_CHEQUE" })[documentType],
      }));
    }
    const documentKey = { AADHAAR:"aadharCard", PAN:"panCard", RESUME:"resume", EDUCATION:"degreeCertificate", OFFER_LETTER:"offerLetter", JOINING_LETTER:"joiningLetter" }[documentType];
    if (documentKey && sourceFile) setDocs(current => ({ ...current, [documentKey]: sourceFile }));
  };

  const next = () => {
    const err = validate();
    if (err) { setError(err); return; }
    setError("");
    // When navigating to review (step 5), snapshot salary for display
    if (step===4) setSalaryDisplay({...salaryRef.current});
    setStep(s => Math.min(s+1, STEPS.length));
  };

  const prev = () => { setError(""); setStep(s => Math.max(s-1, 1)); };

  const handleSubmit = async () => {
    if (!tenantCode) { setError("Tenant code not found."); return; }
    const formError = validate(1);
    if (formError) { setStep(1); setError(formError); return; }
    setSaving(true); setError(""); setLogs([]);
    let userId = null;

    try {
      addLog("Registering employee…");
      const regRes = await api.post("/api/auth/register", {
        fullName:   personal.fullName.trim(),
        email:      personal.email.trim().toLowerCase(),
        password:   personal.password,
        mobile:     personal.mobile     ||null,
        employeeId: personal.employeeId ||null,
        dob:        personal.dob        ||null,
        gender:     personal.gender     ||null,
        joiningDate:personal.joiningDate||null,
        department: personal.department ||null,
        position:   personal.position   ||null,
        reportingManagerId: personal.reportingManagerId ? Number(personal.reportingManagerId) : null,
        role:       personal.role       ||"EMPLOYEE",
        tenantCode,
        companyId: companyId && Number.isFinite(Number(companyId)) ? Number(companyId) : null,
      });
      const regData = regRes.data;
      if (!regData.success) throw new Error(regData.message||"Registration failed");
      userId = regData.data?.id||regData.data?.userId||regData.data?.user?.id;
      if (!userId) throw new Error("No userId returned.");
      setActivationSent(Boolean(regData.data?.emailSent));
      addLog(regData.data?.emailSent
        ? `Activation email sent to ${personal.email.trim().toLowerCase()}`
        : "Account created, but the activation email was not sent. Check mail configuration and resend it.",
        Boolean(regData.data?.emailSent));
      addLog(`✅ Registered — userId: ${userId}`);

      // Salary — read from ref
      const s = salaryRef.current;
      const toF = (v) => v ? parseFloat(v) : null;
      const components = buildSalaryComponents(s, componentToggles);
      const hasSalary = AMOUNT_KEYS.some(k => s[k] && parseFloat(s[k]) > 0);
      const hasSalaryProfile = hasSalary || Boolean(meta.panNumber?.trim());
      if (hasSalaryProfile) {
        addLog("Saving salary…");
        try {
          const sr = await api.post(`/api/salary/employee/${userId}`, {
            annualCtc:          toF(s.annualCtc),
            monthlyGross:       toF(s.monthlyGross),
            basicSalary:        toF(s.basicSalary),
            hra:                toF(s.hra),
            specialAllowance:   toF(s.specialAllowance),
            transportAllowance: toF(s.transportAllowance),
            medicalAllowance:   toF(s.medicalAllowance),
            lta:                toF(s.lta),
            otherAllowance:     toF(s.otherAllowance),
            pfEmployee:         toF(s.pfEmployee),
            pfEmployer:         toF(s.pfEmployer),
            professionalTax:    toF(s.professionalTax),
            tds:                toF(s.tds),
            esiEmployee:        toF(s.esiEmployee),
            esiEmployer:        toF(s.esiEmployer),
            otherDeduction:     toF(s.otherDeduction),
            netTakeHome:        toF(s.netTakeHome),
            payCycle:           meta.payCycle     ||"MONTHLY",
            salaryMode:         meta.salaryMode   ||"BANK_TRANSFER",
            effectiveFrom:      meta.effectiveFrom||null,
            salaryGrade:        meta.salaryGrade  ||null,
            payBand:            meta.payBand      ||null,
            pfUan:              meta.pfUan        ||null,
            esiNumber:          meta.esiNumber     ||null,
            panNumber:          meta.panNumber     ||null,
            remarks:            meta.remarks      ||null,
            components: hasSalary ? components : [],
          });
          const sd = sr.data;
          if (!sd.success) addLog(`⚠ Salary: ${sd.message||"error"}`, false);
          else addLog("✅ Salary saved");
        } catch(e) { addLog(`⚠ Salary: ${e.message}`, false); }
      } else { addLog("ℹ Salary skipped (no values entered)"); }

      // Bank
      if (bank.bankName||bank.accountNumber||bank.ifscCode) {
        addLog("Saving bank…");
        try {
          const bb = {...bank}; delete bb.proofFile;
          const br = await api.post(`/api/bank/employee/${userId}`, bb);
          const bd = br.data;
          if (!bd.success) addLog(`⚠ Bank: ${bd.message||"error"}`, false);
          else addLog("✅ Bank saved");
        } catch(e) { addLog(`⚠ Bank: ${e.message}`, false); }
      }

      if (bank.proofFile) {
        addLog("Uploading bank proof…");
        try {
          const fd = new FormData();
          fd.append("file", bank.proofFile);
          fd.append("proofDocumentType", bank.proofDocumentType||"CANCELLED_CHEQUE");
          const pr = await api.post(`/api/bank/employee/${userId}/upload-proof`, fd);
          const pd = pr.data;
          if (!pd.success) addLog(`⚠ Proof: ${pd.message||"error"}`, false);
          else addLog("✅ Bank proof uploaded");
        } catch(e) { addLog(`⚠ Proof: ${e.message}`, false); }
      }

      // Documents
      for (const {key} of DOC_TYPES) {
        if (docs[key]) {
          addLog(`Uploading ${key}…`);
          try {
            const fd = new FormData();
            fd.append("file", docs[key]);
            fd.append("documentType", key);
            const dr = await api.post(`/api/documents/upload/${userId}`, fd);
            const dd = dr.data;
            if (!dd.success) addLog(`⚠ ${key}: ${dd.message||"error"}`, false);
            else addLog(`✅ ${key} uploaded`);
          } catch(e) { addLog(`⚠ ${key}: ${e.message}`, false); }
        }
      }

      setSuccess(true);
      const isCompanyAdmin = (localStorage.getItem("role") || "").toUpperCase() === "ADMIN";
      setTimeout(() => navigateTo?.(isCompanyAdmin ? "ad_team" : "sa_team"), 3000);
    } catch(err) {
      const message = err.response?.data?.message || err.message || "Registration failed.";
      setError(message);
      addLog(`❌ ${message}`, false);
    } finally { setSaving(false); }
  };

  if (success) {
    return (
      <div className="addEmp ae-success-page">
        <div className="ae-success-card">
          <span className="ae-success-icon"><Check size={24}/></span>
          <span className="ae-step-kicker">EMPLOYEE ONBOARDING</span>
          <h2>{activationSent ? "Employee added successfully" : "Employee added; activation email pending"}</h2>
          <p>The employee profile has been created. You can review the registration activity below.</p>
          <div className="ae-success-log">{logs.map((l,i) => (
            <div key={i} className={l.ok ? "is-ok" : "is-error"}><span>{l.ok ? "✓" : "!"}</span>{l.msg}</div>
          ))}</div>
          <div className="ae-success-actions">
            <span>Returning to employees shortly…</span>
            <button className="ae-action-button ae-action-primary" onClick={()=>navigateTo?.(employeeListPage)}>View employees <ArrowRight size={15}/></button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@700;800;900&family=Figtree:wght@400;500;600;700&display=swap');
        .addEmp { font-family:'Figtree',sans-serif; color:#13263c; max-width:1220px !important; padding:24px 28px 38px !important; }
        .ae-breadcrumb { display:flex; align-items:center; gap:8px; color:#8291a5; font-size:11px; font-weight:600; margin-bottom:17px; }
        .ae-breadcrumb button { display:inline-flex; align-items:center; gap:6px; border:0; background:transparent; color:#51647c; font:inherit; cursor:pointer; padding:0; }
        .ae-breadcrumb button:hover { color:#f2673a; }
        .ae-crumb-current { color:#1b3047; font-weight:700; }
        .ae-page-head { display:flex; justify-content:space-between; align-items:flex-end; gap:20px; margin-bottom:18px; }
        .ae-header-actions { display:flex; align-items:center; gap:9px; }
        .ae-back-button { min-height:36px; display:inline-flex; align-items:center; gap:7px; border:1px solid #e1e7ef; border-radius:9px; padding:0 11px; color:#5e7188; background:#fff; font:650 10px 'Figtree',sans-serif; cursor:pointer; transition:all .16s; white-space:nowrap; }
        .ae-back-button:hover { border-color:#f4b59c; color:#df643b; background:#fffaf7; }
        .ae-title-wrap { display:flex; align-items:flex-start; gap:13px; }
        .ae-title-mark { width:5px; height:48px; border-radius:5px; background:linear-gradient(180deg,#ff713e,#f6aa45); flex-shrink:0; }
        .ae-page-head h1 { font:800 26px/1.18 'Outfit',sans-serif; letter-spacing:-.035em; color:#10263b; margin:0; }
        .ae-page-head p { color:#78899f; font-size:13px; margin:5px 0 0; line-height:1.5; }
        .ae-tenant-pill { display:inline-flex; align-items:center; gap:8px; padding:8px 12px; background:#fff; border:1px solid #e1e8f0; border-radius:11px; color:#52657d; font-size:11px; font-weight:700; box-shadow:0 2px 8px rgba(18,38,59,.035); white-space:nowrap; }
        .ae-tenant-dot { width:7px; height:7px; border-radius:50%; background:#18b981; box-shadow:0 0 0 3px rgba(24,185,129,.12); }
        .ae-wizard { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:10px; margin:20px 0 16px; }
        .ae-step-item { min-width:0; display:flex; align-items:center; gap:10px; padding:12px 13px; border-radius:14px; border:1px solid #e2e9f1; background:rgba(255,255,255,.74); transition:all .2s ease; }
        .ae-step-item.is-current { background:#fff; border-color:#ffc7b1; box-shadow:0 5px 16px rgba(242,103,58,.09); }
        .ae-step-item.is-done { background:#f5fbf8; border-color:#d5eee1; }
        .ae-step-icon { width:34px; height:34px; display:grid; place-items:center; flex:0 0 34px; border-radius:11px; color:#7d8da2; background:#edf1f6; }
        .ae-step-item.is-current .ae-step-icon { color:#fff; background:#f36b3d; box-shadow:0 4px 9px rgba(243,107,61,.22); }
        .ae-step-item.is-done .ae-step-icon { color:#13885e; background:#dcf5e8; }
        .ae-step-meta { min-width:0; }
        .ae-step-number { display:block; font-size:9px; color:#9aa8b9; letter-spacing:.08em; font-weight:800; margin-bottom:3px; }
        .ae-step-name { display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:11px; font-weight:700; color:#718198; }
        .ae-step-item.is-current .ae-step-name { color:#1a2f46; }
        .ae-step-item.is-done .ae-step-name { color:#368263; }
        .ae-form-card { background:#fff; border:1px solid #e5ebf2; border-radius:18px; box-shadow:0 8px 28px rgba(16,38,59,.055); padding:27px 30px; min-height:360px; animation:ae-fade .22s ease; }
        .ae-form-card .ae-step-content > h3 { font:750 18px/1.25 'Outfit','Figtree',sans-serif !important; color:#172d44 !important; letter-spacing:-.02em; }
        .ae-step-content { display:flex; flex-direction:column; gap:15px; }
        .ae-step-intro { margin-bottom:0; }
        .ae-step-kicker { display:block; color:#e76d45; font-size:9px; letter-spacing:.12em; font-weight:800; margin-bottom:5px; }
        .ae-step-intro h3 { color:#172d44; font:750 18px/1.25 'Outfit','Figtree',sans-serif; margin:0; letter-spacing:-.02em; }
        .ae-step-intro p { color:#8391a4; font-size:12px; line-height:1.5; margin:4px 0 0; }
        .ae-subcard { border:1px solid #e8edf3; background:#fff; border-radius:14px; padding:17px 18px 18px; }
        .ae-subcard-head { display:flex; align-items:center; justify-content:space-between; gap:12px; color:#a2afbf; margin-bottom:15px; }
        .ae-subcard-head h4 { color:#253b53; font-size:12px; font-weight:750; margin:0; }
        .ae-subcard-head p { color:#99a6b6; font-size:10px; margin:3px 0 0; }
        .ae-password-wrap { position:relative; }
        .ae-password-toggle { position:absolute; right:8px; top:50%; transform:translateY(-50%); width:30px; height:30px; border:0; border-radius:8px; color:#72849a; background:transparent; display:grid; place-items:center; cursor:pointer; }
        .ae-password-toggle:hover { color:#ec683c; background:#fff3ee; }
        .ae-ocr-card { padding:17px 18px; border:1px solid #e5eaf1; border-radius:15px; background:linear-gradient(130deg,#fff 0%,#fffaf7 100%); box-shadow:0 3px 12px rgba(24,43,64,.035); transition:border-color .16s,background .16s; }
        .ae-ocr-card.is-dragging { border-color:#f37b52; background:#fff6f1; }
        .ae-ocr-title-row { display:flex; align-items:center; gap:10px; margin-bottom:14px; }
        .ae-ocr-icon { display:grid; place-items:center; width:36px; height:36px; flex:0 0 36px; border-radius:11px; background:#fff0e8; color:#ec6b3d; }
        .ae-ocr-title { font-size:12px; font-weight:800; color:#20364d; }
        .ae-ocr-description { font-size:10px; color:#8795a8; margin-top:3px; }
        .ae-ocr-tag { margin-left:auto; border-radius:7px; padding:5px 7px; color:#d96a40; background:#fff1e9; font-size:8px; letter-spacing:.08em; font-weight:800; white-space:nowrap; }
        .ae-ocr-controls { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:10px; align-items:end; }
        .ae-ocr-item-row { display:grid; grid-template-columns:minmax(150px,1fr) minmax(180px,230px) auto; align-items:center; gap:9px; }
        .ae-ocr-file-name { min-width:0; font-size:11px; color:#334155; font-weight:700; overflow-wrap:anywhere; }
        .ae-ocr-file-name small { display:block; margin-top:2px; font-size:10px; color:#94a3b8; font-weight:500; }
        .ae-remove-file { border:1px solid #fecaca; border-radius:8px; padding:7px 10px; background:#fff7f5; color:#b91c1c; cursor:pointer; font-size:11px; }
        .ae-dropzone { min-height:58px; width:100%; display:flex; align-items:center; gap:10px; border:1px dashed #cad5e1; border-radius:11px; padding:8px 11px; text-align:left; background:#fff; cursor:pointer; transition:all .16s; }
        .ae-dropzone:hover { border-color:#f18a62; background:#fffdfb; }
        .ae-drop-icon { display:grid; place-items:center; width:34px; height:34px; flex:0 0 34px; border-radius:9px; background:#f3f6fa; color:#72849a; }
        .ae-drop-copy { min-width:0; display:flex; flex-direction:column; gap:3px; }
        .ae-drop-copy strong { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:10px; color:#334960; }
        .ae-drop-copy small { font-size:9px; color:#98a5b5; }
        .ae-browse { margin-left:auto; border:1px solid #e3e9f0; padding:6px 9px; border-radius:7px; color:#64768d; background:#fff; font-size:9px; font-weight:700; }
        .ae-scan-button { min-height:42px; display:inline-flex; align-items:center; justify-content:center; gap:7px; border:0; border-radius:10px; padding:0 14px; background:#f36c3f; color:#fff; font:700 11px 'Figtree',sans-serif; box-shadow:0 4px 10px rgba(243,108,63,.18); cursor:pointer; transition:all .16s; white-space:nowrap; }
        .ae-scan-button:hover:not(:disabled) { background:#e85d31; transform:translateY(-1px); }
        .ae-scan-button:disabled { opacity:.55; cursor:not-allowed; box-shadow:none; }
        .ae-spinner { width:13px; height:13px; border:2px solid rgba(255,255,255,.45); border-top-color:#fff; border-radius:50%; animation:ae-spin .7s linear infinite; }
        .ae-review-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; }
        .ae-review-heading { grid-column:1/-1; }
        .ae-review-grid > div { min-width:0; }
        .ae-success-page { min-height:68vh; display:grid; place-items:center; padding-top:32px !important; }
        .ae-success-card { width:min(100%,650px); padding:36px; background:#fff; border:1px solid #e4ebf2; border-radius:20px; box-shadow:0 12px 36px rgba(16,38,59,.08); text-align:center; }
        .ae-success-icon { width:54px; height:54px; margin:0 auto 16px; display:grid; place-items:center; border-radius:17px; color:#0f9568; background:#e5f7ef; }
        .ae-success-card .ae-step-kicker { margin-bottom:7px; }
        .ae-success-card h2 { margin:0; color:#152b42; font:750 22px/1.3 'Outfit','Figtree',sans-serif; }
        .ae-success-card > p { margin:7px 0 20px; color:#8291a4; font-size:12px; }
        .ae-success-log { text-align:left; background:#f8fafc; border:1px solid #e8edf3; border-radius:12px; padding:12px 15px; max-height:220px; overflow:auto; }
        .ae-success-log > div { display:flex; align-items:flex-start; gap:8px; padding:5px 0; color:#53677f; font-size:10px; font-weight:600; line-height:1.45; }
        .ae-success-log > div span { width:15px; height:15px; display:grid; place-items:center; flex:0 0 15px; border-radius:50%; background:#e7f6ef; color:#0b9464; font-size:9px; }
        .ae-success-log > div.is-error { color:#a35b33; }
        .ae-success-log > div.is-error span { color:#c25b34; background:#fff0e8; }
        .ae-success-actions { margin-top:16px; display:flex; align-items:center; justify-content:space-between; gap:10px; color:#98a5b5; font-size:10px; }
        .ae-actions { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-top:15px; padding:14px 2px 0; }
        .ae-actions-right { display:flex; align-items:center; gap:9px; }
        .ae-action-button { min-height:41px; display:inline-flex; align-items:center; justify-content:center; gap:8px; padding:0 16px; border-radius:10px; font:700 11px 'Figtree',sans-serif; cursor:pointer; transition:all .16s; }
        .ae-action-button:hover:not(:disabled) { transform:translateY(-1px); }
        .ae-action-button:disabled { opacity:.45; cursor:not-allowed; }
        .ae-action-secondary { border:1px solid #dfe6ee; color:#52667e; background:#fff; }
        .ae-action-secondary:hover:not(:disabled) { border-color:#cbd6e2; background:#f9fbfd; }
        .ae-action-primary { border:1px solid #ed673b; color:#fff; background:#f36c3f; box-shadow:0 4px 10px rgba(243,108,63,.16); }
        .ae-action-primary:hover:not(:disabled) { background:#e85d31; }
        .ae-action-submit { border-color:#0b8a61; background:#0c9a6b; box-shadow:0 4px 10px rgba(12,154,107,.16); }
        .ae-action-submit:hover:not(:disabled) { background:#087e57; }
        .ae-ocr-result { background:#f8fbfd !important; border-color:#e3ebf2 !important; border-radius:11px; padding:12px !important; }
        .addEmp textarea { font:400 13px/1.5 'Figtree',sans-serif; }
        .addEmp input:focus,.addEmp select:focus,.addEmp textarea:focus { outline:none; border-color:#ff784f !important; box-shadow:0 0 0 3px rgba(255,107,53,.12) !important; }
        .ae-document-row:hover { border-color:#d6e0e9 !important; box-shadow:0 3px 10px rgba(21,42,62,.035); }
        @keyframes ae-fade { from{opacity:0;transform:translateY(4px)} to{opacity:1;transform:none} }
        @keyframes ae-spin { to { transform:rotate(360deg); } }
        @media (max-width: 980px) {
          .ae-wizard { grid-template-columns:repeat(5,minmax(130px,1fr)); overflow-x:auto; padding-bottom:3px; }
          .ae-step-item { padding:10px; }
          .ae-step-name { font-size:10px; }
          .ae-ocr-controls { grid-template-columns:minmax(0,1fr) auto; }
          .ae-scan-button { grid-column:auto; justify-self:start; }
        }
        @media (max-width: 640px) {
          .addEmp { padding:18px 14px 28px !important; }
          .ae-page-head { align-items:flex-start; flex-direction:column; gap:12px; }
          .ae-header-actions { width:100%; justify-content:space-between; flex-wrap:wrap; }
          .ae-page-head h1 { font-size:23px; }
          .ae-wizard { grid-template-columns:repeat(5,118px); margin:16px 0 12px; }
          .ae-form-card { padding:19px 14px; border-radius:14px; }
          .ae-success-card { padding:25px 17px; }
          .ae-success-actions { flex-direction:column; }
          .addEmp .ae-grid { grid-template-columns:minmax(0,1fr) !important; }
          .addEmp .ae-grid > div[style*="grid-column"] { grid-column:1 !important; }
          .ae-subcard { padding:14px 12px; }
          .ae-ocr-controls { grid-template-columns:minmax(0,1fr); }
          .ae-ocr-item-row { grid-template-columns:minmax(0,1fr); }
          .ae-scan-button { grid-column:1; width:100%; }
          .ae-ocr-tag { display:none; }
          .ae-review-grid { grid-template-columns:1fr; }
          .ae-review-heading { grid-column:auto; }
          .ae-actions { align-items:stretch; flex-direction:column-reverse; }
          .ae-actions-right { display:grid; grid-template-columns:1fr 1fr; }
          .ae-action-button { padding:0 10px; }
        }
      `}</style>

      <div className="addEmp">
        <div className="ae-breadcrumb"><span>Admin Console</span><span>/</span><span>Workforce</span><span>/</span><span className="ae-crumb-current">Add employee</span></div>
        <div className="ae-page-head">
          <div className="ae-title-wrap"><span className="ae-title-mark"/><div>
            <h1>Add New Employee</h1>
            <p>Enter employee details or scan documents to fill matching fields.</p>
          </div></div>
          <div className="ae-header-actions">
            <button className="ae-back-button" onClick={()=>navigateTo?.(employeeListPage)}><ArrowLeft size={14}/> Back to employees</button>
            {tenantCode && <div className="ae-tenant-pill"><span className="ae-tenant-dot"/>Tenant <strong>{tenantCode}</strong></div>}
          </div>
        </div>

        {/* Step Indicator */}
        <div className="ae-wizard" aria-label="Employee onboarding progress">
          {STEPS.map(s => {
            const done   = step > s.id;
            const active = step === s.id;
            const StepIcon = s.Icon;
            return (
              <div key={s.id} className={`ae-step-item${active?" is-current":""}${done?" is-done":""}`} aria-current={active?"step":undefined}>
                <span className="ae-step-icon">{done ? <Check size={17}/> : <StepIcon size={16}/>}</span>
                <span className="ae-step-meta"><span className="ae-step-number">STEP 0{s.id}</span><span className="ae-step-name">{s.label}</span></span>
              </div>
            );
          })}
        </div>

        <OcrAssist onApply={applyOcrFields} />

        {error && (
          <div role="alert" style={{ background:"#fff5f3", border:"1px solid #ffd1c6", borderRadius:11,
            padding:"11px 14px", fontSize:12, color:"#a43d29", fontWeight:600, marginBottom:14 }}>
            ⚠ {error}
          </div>
        )}

        {/* Form Card */}
        <div className="ae-form-card">
          {step===1 && <StepPersonal data={personal} onChange={setPersonal} managers={managers} canCreateAdmin={canCreateAdmin} />}
          {step===2 && (
            <StepSalary
              salary={salaryRef.current}
              onCommit={handleCommit}
              meta={meta}
              onMeta={handleMetaChange}
              toggles={componentToggles}
              onToggle={handleToggle}
            />
          )}
          {step===3 && <StepBank      data={bank} onChange={setBank} />}
          {step===4 && <StepDocuments data={docs} onChange={setDocs} />}
          {step===5 && <StepReview    personal={personal} salary={salaryDisplay} meta={meta} bank={bank} docs={docs} />}
        </div>

        {/* Navigation */}
        <div className="ae-actions">
          <button className="ae-action-button ae-action-secondary" onClick={prev} disabled={step===1 || saving}>
            <ArrowLeft size={15}/> Previous step
          </button>
          <div className="ae-actions-right">
            {step > 1 && step < 5 && <button className="ae-action-button ae-action-secondary" onClick={next} disabled={saving}>Skip optional step</button>}
            {step < STEPS.length ? (
              <button className="ae-action-button ae-action-primary" onClick={next} disabled={saving}>
                {step===4 ? "Review details" : "Next step"} <ArrowRight size={15}/>
              </button>
            ) : (
              <button className="ae-action-button ae-action-primary ae-action-submit" onClick={handleSubmit} disabled={saving}>
                {saving ? "Submitting…" : "Submit employee"} {saving ? <span className="ae-spinner"/> : <Check size={15}/>}
              </button>
            )}
          </div>
        </div>

        {saving && logs.length > 0 && (
          <div style={{ marginTop:16, background:"#0f172a", borderRadius:12, padding:"12px 16px" }}>
            <p style={{ fontSize:10, fontWeight:700, color:"#64748b",
              textTransform:"uppercase", letterSpacing:"0.07em", margin:"0 0 8px" }}>
              Submission Progress
            </p>
            {logs.map((l,i) => (
              <div key={i} style={{ fontSize:11, color:l.ok?"#4ade80":"#f87171",
                fontWeight:600, padding:"2px 0", fontFamily:"monospace" }}>
                {l.msg}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
