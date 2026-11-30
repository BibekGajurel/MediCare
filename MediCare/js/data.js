const AROGYAM_DATA = {
  categories: [
    { key: "cardiology", name: "Cardiology", icon: "HE", symptoms: "Chest pain, BP, heart rhythm", department: "Cardiology" },
    { key: "neurology", name: "Neurology", icon: "BR", symptoms: "Stroke, migraine, seizures", department: "Neurology" },
    { key: "ophthalmology", name: "Ophthalmology", icon: "EY", symptoms: "Eye pain, vision issues", department: "Ophthalmology" },
    { key: "orthopedics", name: "Orthopedics", icon: "BO", symptoms: "Bones, joints, fracture", department: "Orthopedics" },
    { key: "pulmonology", name: "Pulmonology", icon: "LU", symptoms: "Breathing, asthma, lungs", department: "Pulmonology" },
    { key: "ent", name: "ENT", icon: "EA", symptoms: "Ear, nose, throat", department: "ENT" },
    { key: "pediatrics", name: "Pediatrics", icon: "CH", symptoms: "Child and newborn care", department: "Pediatrics" },
    { key: "general-medicine", name: "General Medicine", icon: "GM", symptoms: "Fever, diabetes, general care", department: "General Medicine" },
    { key: "hepatology", name: "Hepatology", icon: "LV", symptoms: "Liver and digestive health", department: "Hepatology" }
  ],
  hospitals: [
    {
      id: 1,
      name: "Bir Hospital",
      location: "Mahaboudha, Kathmandu, Bagmati Province",
      district: "kathmandu",
      type: "Government",
      specialties: ["Internal Medicine", "Dermatology", "Pulmonology", "Cardiology", "Hepatology"],
      description: "Government central hospital with multiple specialty departments and 24-hour emergency services.",
      phone: "01-5321988",
      emergency: true,
      source: "Official hospital page",
      sourceUrl: "https://www.birhospital.gov.np/en"
    },
    {
      id: 2,
      name: "Patan Hospital",
      location: "Lagankhel, Lalitpur, Bagmati Province",
      district: "lalitpur",
      type: "Teaching hospital",
      specialties: ["General Medicine", "ENT", "Pediatrics", "Orthopedics"],
      description: "Teaching hospital of Patan Academy of Health Sciences, serving patients from across Nepal.",
      source: "Official hospital and faculty pages",
      sourceUrl: "https://web.pahs.edu.np/patan-hospital/"
    },
    {
      id: 3,
      name: "Provincial Hospital Bhadrapur",
      location: "Bhadrapur-8, Jhapa, Koshi Province",
      district: "jhapa",
      type: "Provincial government hospital",
      specialties: ["Emergency", "OPD", "IPD", "Pharmacy", "Laboratory", "Dialysis", "Physiotherapy"],
      description: "Province-level public health facility with the services listed on its official introduction page.",
      source: "Official hospital introduction",
      sourceUrl: "https://provincehospital.koshi.gov.np/pages/Introduction-6"
    },
    {
      id: 4,
      name: "Lumbini Provincial Hospital",
      location: "Butwal, Rupandehi, Lumbini Province",
      district: "rupandehi",
      type: "Provincial government hospital",
      specialties: [],
      description: "Provincial hospital in Butwal. Contact the hospital directly to confirm current services.",
      source: "Official hospital site",
      sourceUrl: "https://lphospital.lumbini.gov.np/en"
    },
    {
      id: 5,
      name: "Province Hospital, Karnali",
      location: "Birendranagar, Surkhet, Karnali Province",
      district: "surkhet",
      type: "Provincial government hospital",
      specialties: ["General Medicine", "Orthopedics", "Pediatrics"],
      description: "Karnali Province hospital. Its official site lists 24-hour emergency service.",
      phone: "083-522200",
      emergency: true,
      source: "Official hospital staff and service pages",
      sourceUrl: "https://provincehospital.karnali.gov.np/en/staffs"
    },
    {
      id: 6,
      name: "Western Regional Hospital (Pokhara Academy of Health Sciences)",
      location: "Pokhara, Kaski, Gandaki Province",
      district: "kaski",
      type: "Teaching hospital",
      specialties: ["Outpatient Services", "Laboratory"],
      description: "Western Regional Hospital associated with Pokhara Academy of Health Sciences. Its official site lists outpatient services and laboratory reporting.",
      phone: "061-570066",
      source: "Official PoAHS hospital page",
      sourceUrl: "https://poahs.edu.np/contact-us/"
    },
    {
      id: 7,
      name: "Narayani Hospital",
      location: "Birgunj, Parsa, Madhesh Province",
      district: "parsa",
      type: "Government hospital",
      specialties: ["Emergency", "General Medicine", "Surgery", "Maternity Services"],
      description: "Government hospital in Birgunj. Its official website lists 24-hour emergency, general medicine, operation, and maternity services.",
      emergency: true,
      source: "Official hospital site",
      sourceUrl: "https://narayanihospital.gov.np/"
    }
  ],
  doctors: [
    {
      id: 1,
      name: "Prof. Dr. Dilip Sharma",
      specialty: "Hepatology",
      designation: "Doctor, Department of Hepatology",
      hospital: "Bir Hospital",
      source: "Official doctor profile",
      sourceUrl: "https://www.birhospital.gov.np/en/doctor/39"
    },
    {
      id: 2,
      name: "Samita Acharya",
      specialty: "General Medicine",
      designation: "Professor, General Practice & Emergency Medicine",
      hospital: "Patan Hospital",
      source: "Official PAHS faculty directory",
      sourceUrl: "https://web.pahs.edu.np/community/faculty-at-pahs/"
    },
    {
      id: 3,
      name: "Ajit Nepal",
      specialty: "ENT",
      designation: "Professor, ENT Department",
      hospital: "Patan Hospital",
      source: "Official PAHS faculty directory",
      sourceUrl: "https://web.pahs.edu.np/community/faculty-at-pahs/"
    },
    {
      id: 4,
      name: "Shrijana Shrestha",
      specialty: "Pediatrics",
      designation: "Professor, Pediatrics Department",
      hospital: "Patan Hospital",
      source: "Official PAHS faculty directory",
      sourceUrl: "https://web.pahs.edu.np/community/faculty-at-pahs/"
    },
    {
      id: 5,
      name: "डा. सुवाश शर्मा",
      specialty: "Pediatrics",
      designation: "Consultant Pediatrician",
      hospital: "Province Hospital, Karnali",
      source: "Official hospital staff directory",
      sourceUrl: "https://provincehospital.karnali.gov.np/en/staffs"
    },
    {
      id: 6,
      name: "डा. विकाश के.सी.",
      specialty: "Orthopedics",
      designation: "Senior Consultant Orthopedic Surgeon",
      hospital: "Province Hospital, Karnali",
      source: "Official hospital staff directory",
      sourceUrl: "https://provincehospital.karnali.gov.np/en/staffs"
    },
    {
      id: 7,
      name: "Samir Paudel",
      specialty: "Cardiology",
      designation: "Chief Consultant Cardiologist",
      hospital: "Bir Hospital",
      source: "Official Bir Hospital doctor profile",
      sourceUrl: "https://www.birhospital.gov.np/en/doctor/18"
    },
    {
      id: 8,
      name: "Prabha Chapagain Koirala",
      specialty: "Cardiology",
      designation: "Chief Consultant Physician & Cardiologist",
      hospital: "Bir Hospital",
      source: "Official Bir Hospital doctor profile",
      sourceUrl: "https://www.birhospital.gov.np/en/doctor/292"
    },
    {
      id: 9,
      name: "Kunjang Sherpa",
      specialty: "Cardiology",
      designation: "Consultant Cardiologist",
      hospital: "Bir Hospital",
      source: "Official Bir Hospital doctor profile",
      sourceUrl: "https://www.birhospital.gov.np/en/doctor/294"
    },
    {
      id: 10,
      name: "Deepak Kumar Mishra",
      specialty: "Cardiology",
      designation: "Consultant Cardiologist",
      hospital: "Bir Hospital",
      source: "Official Bir Hospital doctor profile",
      sourceUrl: "https://www.birhospital.gov.np/en/doctor/267"
    },
    {
      id: 11,
      name: "Binayak Gautam",
      specialty: "Cardiology",
      designation: "Senior Consultant Cardiologist",
      hospital: "Bir Hospital",
      source: "Official Bir Hospital doctor profile",
      sourceUrl: "https://www.birhospital.gov.np/en/doctor/19"
    }
  ],
  testimonials: [
    { name: "MediCare", role: "Directory note", quote: "Directory entries link to official hospital or faculty sources. Contact facilities directly to confirm current services and schedules." }
  ]
};

if (typeof window !== "undefined") window.AROGYAM_DATA = AROGYAM_DATA;
if (typeof module !== "undefined" && module.exports) module.exports = AROGYAM_DATA;
