import { dayOffset } from "@/lib/format";
import type { CollectionName, Row } from "@/lib/store";

const iso = (days: number, hour = 9, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};

const patients: Row[] = [
  ["Aarav Sharma", 34, "Male", "+91 98300 11001", "B+", "Kolkata", "Outpatient", "Hypertension"],
  ["Priya Das", 29, "Female", "+91 98300 11002", "O+", "Howrah", "Admitted", "Migraine"],
  ["Rohan Gupta", 41, "Male", "+91 98300 11003", "A+", "Salt Lake", "Admitted", "Knee injury"],
  ["Ishita Dey", 26, "Female", "+91 98300 11004", "AB+", "Dum Dum", "Outpatient", "Skin allergy"],
  ["Kabir Ghosh", 58, "Male", "+91 98300 11005", "O-", "Behala", "Admitted", "Cardiac arrhythmia"],
  ["Ananya Roy", 7, "Female", "+91 98300 11006", "A-", "Garia", "Admitted", "Viral fever"],
  ["Sourav Mukherjee", 63, "Male", "+91 98300 11007", "B-", "Barasat", "Admitted", "Type 2 diabetes"],
  ["Meera Banerjee", 37, "Female", "+91 98300 11008", "O+", "New Town", "Discharged", "Appendectomy"],
  ["Debashis Paul", 49, "Male", "+91 98300 11009", "A+", "Jadavpur", "Admitted", "Lower back pain"],
  ["Tanushree Sen", 31, "Female", "+91 98300 11010", "B+", "Tollygunge", "Admitted", "Pregnancy care"],
  ["Imran Khan", 45, "Male", "+91 98300 11011", "AB-", "Park Circus", "Discharged", "Fracture (radius)"],
  ["Sneha Chatterjee", 22, "Female", "+91 98300 11012", "O+", "Ballygunge", "Outpatient", "Asthma"],
].map(([name, age, gender, phone, bloodGroup, city, status, condition], i) => ({
  id: `p${i + 1}`,
  code: `MC-${1001 + i}`,
  name: name as string,
  age: age as number,
  gender: gender as string,
  phone: phone as string,
  bloodGroup: bloodGroup as string,
  city: city as string,
  status: status as string,
  condition: condition as string,
  lastVisit: dayOffset(-(i % 9)),
}));

const staff: Row[] = [
  ["Dr. Ananya Sen", "Doctor", "Cardiology", "Cardiologist"],
  ["Dr. Rahul Roy", "Doctor", "Neurology", "Neurologist"],
  ["Dr. Meera Bose", "Doctor", "Orthopedics", "Orthopedic Surgeon"],
  ["Dr. Arjun Paul", "Doctor", "Dermatology", "Dermatologist"],
  ["Dr. Kavita Nair", "Doctor", "General Medicine", "Physician"],
  ["Sister Rekha Dutta", "Nurse", "ICU", "Head Nurse"],
  ["Nurse Pooja Singh", "Nurse", "General Medicine", "Staff Nurse"],
  ["Subhas Biswas", "Receptionist", "Front Desk", "Front Desk Executive"],
  ["Farhan Ali", "Lab Technician", "Pathology", "Senior Technician"],
  ["Lata Mehta", "Pharmacist", "Pharmacy", "Chief Pharmacist"],
  ["Debjani Ghosh", "Accountant", "Finance", "Billing Accountant"],
].map(([name, role, department, title], i) => ({
  id: `s${i + 1}`,
  name: name as string,
  role: role as string,
  department: department as string,
  title: title as string,
  phone: `+91 97330 22${String(i + 10).padStart(3, "0")}`,
  email: `${(name as string).toLowerCase().replace(/[^a-z]+/g, ".").replace(/^\.|\.$/g, "")}@medcore.demo`,
  status: i === 6 ? "On Leave" : "Active",
  joined: dayOffset(-(120 + i * 83)),
}));

const departments: Row[] = [
  ["Cardiology", "Dr. Ananya Sen", 40, 2, "Floor 3"],
  ["Neurology", "Dr. Rahul Roy", 25, 1, "Floor 4"],
  ["Orthopedics", "Dr. Meera Bose", 25, 1, "Floor 2"],
  ["Dermatology", "Dr. Arjun Paul", 10, 1, "Floor 1"],
  ["General Medicine", "Dr. Kavita Nair", 50, 2, "Floor 1"],
  ["ICU", "Sister Rekha Dutta", 12, 1, "Floor 5"],
  ["Pathology", "Farhan Ali", 0, 1, "Ground"],
  ["Pharmacy", "Lata Mehta", 0, 1, "Ground"],
].map(([name, head, beds, staffCount, floor], i) => ({
  id: `d${i + 1}`,
  name: name as string,
  head: head as string,
  beds: beds as number,
  staffCount: staffCount as number,
  floor: floor as string,
  phone: `+91 33 4000 ${String(1100 + i)}`,
  status: "Active",
}));

const apptSeed: [string, string, string, number, string, string, string][] = [
  ["Aarav Sharma", "Dr. Ananya Sen", "Cardiology", 0, "09:00", "Completed", "Follow-up"],
  ["Priya Das", "Dr. Rahul Roy", "Neurology", 0, "09:30", "In Progress", "Consultation"],
  ["Rohan Gupta", "Dr. Meera Bose", "Orthopedics", 0, "10:00", "Confirmed", "Consultation"],
  ["Ishita Dey", "Dr. Arjun Paul", "Dermatology", 0, "10:30", "Pending", "Consultation"],
  ["Kabir Ghosh", "Dr. Ananya Sen", "Cardiology", 0, "11:00", "Confirmed", "Checkup"],
  ["Sneha Chatterjee", "Dr. Kavita Nair", "General Medicine", 0, "11:30", "Pending", "Consultation"],
  ["Ananya Roy", "Dr. Kavita Nair", "General Medicine", 1, "10:00", "Confirmed", "Consultation"],
  ["Debashis Paul", "Dr. Meera Bose", "Orthopedics", 1, "12:00", "Pending", "Follow-up"],
  ["Sourav Mukherjee", "Dr. Kavita Nair", "General Medicine", 2, "09:15", "Confirmed", "Checkup"],
  ["Tanushree Sen", "Dr. Ananya Sen", "Cardiology", 3, "14:00", "Pending", "Checkup"],
  ["Imran Khan", "Dr. Meera Bose", "Orthopedics", -1, "10:30", "Completed", "Follow-up"],
  ["Meera Banerjee", "Dr. Kavita Nair", "General Medicine", -2, "11:00", "Completed", "Follow-up"],
  ["Aarav Sharma", "Dr. Ananya Sen", "Cardiology", -3, "09:45", "Completed", "Consultation"],
  ["Priya Das", "Dr. Rahul Roy", "Neurology", -4, "15:00", "Cancelled", "Consultation"],
  ["Ishita Dey", "Dr. Arjun Paul", "Dermatology", -5, "13:00", "Completed", "Consultation"],
  ["Kabir Ghosh", "Dr. Ananya Sen", "Cardiology", -6, "16:30", "Completed", "Emergency"],
];
const appointments: Row[] = apptSeed.map(([patient, doctor, department, day, time, status, type], i) => ({
  id: `a${i + 1}`,
  code: `APT-${3001 + i}`,
  patient,
  doctor,
  department,
  date: dayOffset(day),
  time,
  type,
  status,
  notes: "",
}));

const wards: [string, string, number, number][] = [
  ["ICU", "ICU", 4, 6500],
  ["Cardiology Ward", "General", 4, 2200],
  ["Neurology Ward", "General", 3, 2200],
  ["Orthopedics Ward", "Semi-Private", 3, 3200],
  ["Maternity Ward", "Private", 2, 4800],
];
const bedStatuses = ["Occupied", "Occupied", "Available", "Occupied", "Cleaning", "Available", "Occupied", "Available", "Maintenance", "Occupied"];
const admitted = patients.filter((p) => p.status === "Admitted").map((p) => p.name as string);
let bedCounter = 0;
let admittedPointer = 0;
const beds: Row[] = wards.flatMap(([ward, type, count, rate]) =>
  Array.from({ length: count }, (_, n) => {
    let status = bedStatuses[(bedCounter + n * 3) % bedStatuses.length];
    if (status === "Occupied" && admittedPointer >= admitted.length) status = "Available";
    const patient = status === "Occupied" ? admitted[admittedPointer++] : "";
    bedCounter++;
    return {
      id: `b${bedCounter}`,
      bedNo: `${ward.split(" ")[0].slice(0, 3).toUpperCase()}-${String(n + 1).padStart(2, "0")}`,
      ward,
      type,
      status,
      patient,
      since: status === "Occupied" ? dayOffset(-(n + 1)) : "",
      rate,
    };
  }),
);

const medicines: Row[] = [
  ["Paracetamol 500mg", "Analgesic", 12, 100, 2.5, 220, "Sun Pharma"],
  ["Amoxicillin 250mg", "Antibiotic", 28, 80, 9, 310, "Cipla"],
  ["Azithromycin 500mg", "Antibiotic", 35, 80, 24, 400, "Zydus"],
  ["Metformin 500mg", "Antidiabetic", 420, 150, 3.2, 540, "USV"],
  ["Atorvastatin 20mg", "Statin", 260, 120, 8.5, 480, "Lupin"],
  ["Amlodipine 5mg", "Antihypertensive", 310, 120, 4.1, 600, "Torrent"],
  ["Pantoprazole 40mg", "Antacid", 190, 100, 6.3, 365, "Alkem"],
  ["Cetirizine 10mg", "Antihistamine", 75, 100, 1.8, 450, "Dr. Reddy's"],
  ["Salbutamol Inhaler", "Respiratory", 44, 40, 135, 280, "Cipla"],
  ["Insulin Glargine", "Antidiabetic", 18, 25, 640, 150, "Sanofi"],
  ["Ibuprofen 400mg", "Analgesic", 0, 100, 2.2, 90, "Abbott"],
  ["ORS Sachet", "Rehydration", 520, 200, 12, 700, "FDC"],
  ["Clopidogrel 75mg", "Antiplatelet", 150, 90, 7.4, 510, "Sun Pharma"],
  ["Diclofenac Gel", "Topical", 62, 50, 85, 390, "Novartis"],
].map(([name, category, stock, reorderLevel, price, expiryDays, supplier], i) => ({
  id: `m${i + 1}`,
  name: name as string,
  category: category as string,
  stock: stock as number,
  reorderLevel: reorderLevel as number,
  price: price as number,
  expiry: dayOffset(expiryDays as number),
  supplier: supplier as string,
  batch: `B${24100 + i * 7}`,
}));

const labOrders: Row[] = [
  ["Aarav Sharma", "Lipid Profile", "Dr. Ananya Sen", "Routine", "Completed", 0, "Total cholesterol 212 mg/dL, LDL 138 mg/dL", 850],
  ["Priya Das", "MRI Brain", "Dr. Rahul Roy", "Urgent", "In Progress", 0, "", 6200],
  ["Kabir Ghosh", "Troponin I", "Dr. Ananya Sen", "STAT", "Completed", -1, "0.04 ng/mL — within normal range", 1100],
  ["Sourav Mukherjee", "HbA1c", "Dr. Kavita Nair", "Routine", "Sample Collected", 0, "", 600],
  ["Ananya Roy", "CBC", "Dr. Kavita Nair", "Routine", "Ordered", 0, "", 450],
  ["Rohan Gupta", "X-Ray Knee", "Dr. Meera Bose", "Routine", "Completed", -2, "No fracture; mild joint effusion", 700],
  ["Tanushree Sen", "Glucose Tolerance", "Dr. Ananya Sen", "Routine", "Ordered", 0, "", 520],
  ["Ishita Dey", "Allergy Panel", "Dr. Arjun Paul", "Routine", "In Progress", -1, "", 3400],
  ["Imran Khan", "X-Ray Wrist", "Dr. Meera Bose", "Urgent", "Completed", -3, "Healing radial fracture, good alignment", 700],
  ["Meera Banerjee", "Liver Function Test", "Dr. Kavita Nair", "Routine", "Completed", -4, "ALT 28 U/L, AST 24 U/L — normal", 900],
].map(([patient, test, orderedBy, priority, status, day, result, amount], i) => ({
  id: `l${i + 1}`,
  code: `LAB-${5001 + i}`,
  patient: patient as string,
  test: test as string,
  orderedBy: orderedBy as string,
  priority: priority as string,
  status: status as string,
  orderedOn: dayOffset(day as number),
  result: result as string,
  amount: amount as number,
}));

const invSeed: [string, string, number, number, string, string][] = [
  ["Aarav Sharma", "Cardiology consultation + ECG", 4500, 0, "Paid", "UPI"],
  ["Priya Das", "Neurology consultation + MRI", 8200, 0, "Pending", ""],
  ["Rohan Gupta", "Orthopedic consultation + X-Ray", 2400, 0, "Paid", "Card"],
  ["Kabir Ghosh", "Emergency care + Troponin", 12800, -1, "Partially Paid", "Cash"],
  ["Imran Khan", "Fracture management", 18600, -3, "Paid", "Insurance"],
  ["Meera Banerjee", "Appendectomy (package)", 64000, -9, "Paid", "Insurance"],
  ["Sourav Mukherjee", "Ward charges (3 days)", 9600, -2, "Pending", ""],
  ["Tanushree Sen", "Maternity checkup", 3200, -12, "Paid", "UPI"],
  ["Ishita Dey", "Dermatology consultation", 1500, -35, "Paid", "Cash"],
  ["Debashis Paul", "Physiotherapy (5 sessions)", 7500, -40, "Overdue", ""],
  ["Ananya Roy", "Pediatric consultation", 900, -62, "Paid", "UPI"],
  ["Sneha Chatterjee", "Pulmonary function test", 2800, -75, "Paid", "Card"],
  ["Aarav Sharma", "Annual health package", 11500, -98, "Paid", "Card"],
  ["Priya Das", "Migraine therapy", 5400, -125, "Paid", "UPI"],
  ["Kabir Ghosh", "Cardiac stress test", 6900, -150, "Paid", "Insurance"],
];
const invoices: Row[] = invSeed.map(([patient, description, amount, day, status, method], i) => ({
  id: `i${i + 1}`,
  code: `INV-${2001 + i}`,
  patient,
  description,
  amount,
  date: dayOffset(day),
  status,
  method,
}));

const claims: Row[] = [
  ["Imran Khan", "Star Health", "SH-77120934", 18600, "Settled", -3],
  ["Meera Banerjee", "HDFC Ergo", "HE-33881290", 64000, "Approved", -9],
  ["Kabir Ghosh", "ICICI Lombard", "IL-99012245", 6900, "Under Review", -4],
  ["Sourav Mukherjee", "Niva Bupa", "NB-55120377", 9600, "Submitted", -1],
  ["Debashis Paul", "Care Health", "CH-20114860", 7500, "Rejected", -20],
  ["Tanushree Sen", "Star Health", "SH-77450021", 28000, "Submitted", 0],
].map(([patient, insurer, policyNo, amount, status, day], i) => ({
  id: `c${i + 1}`,
  code: `CLM-${7001 + i}`,
  patient: patient as string,
  insurer: insurer as string,
  policyNo: policyNo as string,
  amount: amount as number,
  status: status as string,
  submitted: dayOffset(day as number),
}));

const prescriptions: Row[] = [
  ["Aarav Sharma", "Dr. Ananya Sen", "Amlodipine 5mg", "1 tablet once daily", "30 days", "Active", 0],
  ["Aarav Sharma", "Dr. Ananya Sen", "Atorvastatin 20mg", "1 tablet at night", "30 days", "Dispensed", -3],
  ["Priya Das", "Dr. Rahul Roy", "Ibuprofen 400mg", "1 tablet when needed", "7 days", "Active", 0],
  ["Sourav Mukherjee", "Dr. Kavita Nair", "Metformin 500mg", "1 tablet twice daily", "60 days", "Active", -2],
  ["Sneha Chatterjee", "Dr. Kavita Nair", "Salbutamol Inhaler", "2 puffs when needed", "30 days", "Dispensed", -5],
  ["Ishita Dey", "Dr. Arjun Paul", "Cetirizine 10mg", "1 tablet at night", "14 days", "Active", -1],
  ["Imran Khan", "Dr. Meera Bose", "Diclofenac Gel", "Apply twice daily", "10 days", "Completed", -12],
  ["Ananya Roy", "Dr. Kavita Nair", "Paracetamol 500mg", "½ tablet every 6 hours", "3 days", "Completed", -62],
].map(([patient, doctor, medicine, dosage, duration, status, day], i) => ({
  id: `r${i + 1}`,
  code: `RX-${4001 + i}`,
  patient: patient as string,
  doctor: doctor as string,
  medicine: medicine as string,
  dosage: dosage as string,
  duration: duration as string,
  status: status as string,
  date: dayOffset(day as number),
}));

const records: Row[] = [
  ["Aarav Sharma", "Dr. Ananya Sen", "Essential hypertension", "Lifestyle changes + Amlodipine", "Consultation", 0],
  ["Kabir Ghosh", "Dr. Ananya Sen", "Paroxysmal atrial fibrillation", "Rate control, monitoring", "Consultation", -1],
  ["Meera Banerjee", "Dr. Meera Bose", "Acute appendicitis", "Laparoscopic appendectomy", "Surgery", -9],
  ["Imran Khan", "Dr. Meera Bose", "Distal radius fracture", "Cast immobilisation", "Imaging", -3],
  ["Sourav Mukherjee", "Dr. Kavita Nair", "Type 2 diabetes mellitus", "Metformin, diet plan", "Consultation", -2],
  ["Priya Das", "Dr. Rahul Roy", "Chronic migraine", "MRI ordered, preventive therapy", "Consultation", 0],
  ["Ishita Dey", "Dr. Arjun Paul", "Allergic dermatitis", "Antihistamine + topical care", "Consultation", -5],
  ["Tanushree Sen", "Dr. Ananya Sen", "Antenatal cardiac review", "Routine monitoring", "Consultation", -12],
].map(([patient, doctor, diagnosis, treatment, type, day], i) => ({
  id: `rec${i + 1}`,
  code: `REC-${6001 + i}`,
  patient: patient as string,
  doctor: doctor as string,
  diagnosis: diagnosis as string,
  treatment: treatment as string,
  type: type as string,
  date: dayOffset(day as number),
  notes: "",
}));

const vitals: Row[] = [
  ["Kabir Ghosh", "142/90", 96, 98.4, 96, "Sister Rekha Dutta", 0],
  ["Priya Das", "118/76", 78, 98.6, 99, "Nurse Pooja Singh", 0],
  ["Sourav Mukherjee", "136/84", 84, 99.1, 97, "Nurse Pooja Singh", 0],
  ["Tanushree Sen", "112/70", 88, 98.2, 98, "Sister Rekha Dutta", 0],
  ["Kabir Ghosh", "148/92", 102, 98.8, 95, "Sister Rekha Dutta", -1],
  ["Sourav Mukherjee", "140/86", 80, 98.9, 96, "Nurse Pooja Singh", -1],
].map(([patient, bp, pulse, temperature, spo2, recordedBy, day], i) => ({
  id: `v${i + 1}`,
  patient: patient as string,
  bp: bp as string,
  pulse: pulse as number,
  temperature: temperature as number,
  spo2: spo2 as number,
  recordedBy: recordedBy as string,
  recordedOn: dayOffset(day as number),
}));

const medNotes: Row[] = [
  ["Kabir Ghosh", "Clopidogrel 75mg", "75mg", "Given after breakfast", "08:30", "Given"],
  ["Sourav Mukherjee", "Metformin 500mg", "500mg", "Monitor glucose after dose", "09:00", "Given"],
  ["Priya Das", "Ibuprofen 400mg", "400mg", "Offered for headache", "10:15", "Given"],
  ["Tanushree Sen", "Iron supplement", "1 tab", "Take with juice", "13:00", "Scheduled"],
  ["Kabir Ghosh", "Atorvastatin 20mg", "20mg", "Evening dose", "20:00", "Scheduled"],
  ["Sourav Mukherjee", "Insulin Glargine", "14 units", "Patient was asleep; retry", "22:00", "Missed"],
].map(([patient, medicine, dose, note, time, status], i) => ({
  id: `mn${i + 1}`,
  patient: patient as string,
  medicine: medicine as string,
  dose: dose as string,
  note: note as string,
  time: time as string,
  status: status as string,
  nurse: i % 2 ? "Nurse Pooja Singh" : "Sister Rekha Dutta",
}));

const schedules: Row[] = [
  ["Monday", "09:00", "13:00", "OPD Room 3", "OPD"],
  ["Monday", "14:00", "16:00", "Ward Rounds", "Rounds"],
  ["Tuesday", "09:00", "13:00", "OPD Room 3", "OPD"],
  ["Wednesday", "08:00", "12:00", "Operation Theatre 1", "Surgery"],
  ["Thursday", "09:00", "13:00", "OPD Room 3", "OPD"],
  ["Friday", "10:00", "14:00", "OPD Room 3", "OPD"],
  ["Saturday", "09:00", "12:00", "Emergency Cover", "Emergency"],
].map(([day, start, end, location, type], i) => ({
  id: `sc${i + 1}`,
  day: day as string,
  start: start as string,
  end: end as string,
  location: location as string,
  type: type as string,
  status: "Active",
}));

const notifications: Row[] = [
  ["Critical stock: Paracetamol 500mg", "Only 12 units remain. Reorder level is 100.", "alert", iso(0, 8, 10), false],
  ["Lab result ready", "Lipid profile for Aarav Sharma has been completed.", "success", iso(0, 9, 5), false],
  ["New appointment request", "Sneha Chatterjee requested a consultation at 11:30 AM.", "info", iso(0, 9, 40), false],
  ["Overdue invoice", "INV-2010 for Debashis Paul is past its due date.", "warning", iso(-1, 17, 20), false],
  ["ICU bed available", "Bed ICU-03 has been cleaned and is ready for admission.", "info", iso(-1, 14, 0), true],
  ["Insurance claim settled", "CLM-7001 (Star Health) has been settled.", "success", iso(-2, 11, 30), true],
  ["Shift reminder", "Evening ward rounds begin at 6:00 PM.", "info", iso(-2, 9, 0), true],
  ["System update", "MedCore demo data has been refreshed.", "info", iso(-3, 10, 0), true],
].map(([title, message, type, time, read], i) => ({
  id: `n${i + 1}`,
  title: title as string,
  message: message as string,
  type: type as string,
  time: time as string,
  read: read as boolean,
}));

const activity: Row[] = [
  ["System", "Demo workspace initialised", "Sample hospital data loaded", iso(-1, 8, 0)],
  ["Subhas Biswas", "Patient registered", "Sneha Chatterjee · MC-1012", iso(0, 8, 45)],
  ["Dr. Ananya Sen", "Appointment completed", "Aarav Sharma · Cardiology", iso(0, 9, 50)],
  ["Farhan Ali", "Lab report uploaded", "LAB-5001 · Lipid Profile", iso(0, 9, 5)],
  ["Debjani Ghosh", "Invoice generated", "INV-2001 · ₹4,500", iso(0, 7, 30)],
].map(([actor, action, detail, time], i) => ({
  id: `act${i + 1}`,
  actor: actor as string,
  action: action as string,
  detail: detail as string,
  time: time as string,
}));

export function seedFor(name: CollectionName): Row[] {
  const all: Record<CollectionName, Row[]> = {
    patients, staff, departments, appointments, beds, medicines, labOrders,
    invoices, claims, prescriptions, records, vitals, medNotes, schedules,
    notifications, activity,
  };
  return all[name].map((row) => ({ ...row }));
}
