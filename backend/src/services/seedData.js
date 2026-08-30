import Collection from "../models/Collection.model.js";
import Document from "../models/Document.model.js";
import DocumentChunk from "../models/DocumentChunk.model.js";
import User from "../models/User.model.js";
import { generateBatchEmbeddings } from "../rag/embeddings.js";
import { vectorStore } from "../rag/vectorStore.js";

export const DEFAULT_COLLECTIONS = [
  {
    _id: "col_admissions_01",
    name: "Admissions",
    description: "Eligibility criteria, entrance exams, application deadlines, and fee structures.",
    department: "Administration",
    icon: "award",
  },
  {
    _id: "col_academics_02",
    name: "Academics",
    description: "Curriculum, attendance regulations, credit requirements, and exam grading systems.",
    department: "Academic Affairs",
    icon: "book",
  },
  {
    _id: "col_hostel_03",
    name: "Hostel & Campus",
    description: "Hostel allotment, mess timings, curfew rules, campus amenities, and discipline guidelines.",
    department: "Student Affairs",
    icon: "home",
  },
  {
    _id: "col_placements_04",
    name: "Placements & Internships",
    description: "Career development cell, average packages, visiting recruiters, eligibility criteria.",
    department: "Training & Placement",
    icon: "briefcase",
  },
  {
    _id: "col_scholarships_05",
    name: "Scholarships & Financial Aid",
    description: "Merit-based scholarships, government aid schemes, fee concessions, and application process.",
    department: "Financial Aid Cell",
    icon: "dollar-sign",
  },
];

export const DEFAULT_DOCUMENTS = [
  {
    id: "doc_admissions_01",
    originalName: "College_Admissions_Handbook_2026.txt",
    collectionName: "Admissions",
    collectionId: "col_admissions_01",
    fileType: "txt",
    pages: [
      {
        pageNumber: 1,
        text: `Apex University of Technology & Science - Official Admissions Guidelines 2026-27.
The college offers undergraduate programs in Computer Science & Engineering (CSE), Electronics & Communication (ECE), Mechanical Engineering (ME), and Civil Engineering (CE), as well as Master's programs in MCA and M.Tech.
Undergraduate Eligibility: Candidates must have passed 10+2 with Physics, Mathematics, and Chemistry with a minimum of 60% aggregate marks (55% for reserved categories). Admission is conducted through JEE Main ranking and State Level Common Entrance Test (CET). Direct management quota admissions require a minimum of 75% in 10+2.
Application Deadlines: Round 1 Registration opens on May 10, 2026, and closes on June 25, 2026. Round 2 Counseling starts July 5, 2026.`,
      },
      {
        pageNumber: 2,
        text: `Fee Structure for Academic Year 2026-2027:
1. B.Tech Computer Science & Engineering: Tuition fee is ₹1,40,000 per year. Examination fee is ₹5,000 per semester.
2. B.Tech ECE, Mechanical, and Civil: Tuition fee is ₹1,15,000 per year.
3. MCA (Master of Computer Applications): Tuition fee is ₹95,000 per year.
4. Security Deposit: A one-time refundable caution deposit of ₹10,000 is payable during initial admission.
Payment options include online net banking, UPI, demand draft in favor of 'Apex University of Technology', or zero-cost installment plans through partner educational banks.`,
      },
    ],
  },
  {
    id: "doc_academics_02",
    originalName: "Academic_Regulations_and_Attendance_Policy.txt",
    collectionName: "Academics",
    collectionId: "col_academics_02",
    fileType: "txt",
    pages: [
      {
        pageNumber: 1,
        text: `Academic Regulations & Examination Policy (Code: AC-REG-2026).
Minimum Attendance Requirement: Students must maintain a minimum attendance of 75% in each registered theory and laboratory course to be eligible to appear for the end-semester examinations.
Medical Leave: A student with an attendance between 65% and 74% may be granted a condonation on genuine medical grounds upon submission of valid hospital records certified by the Chief Medical Officer within 7 days of absence.
Students having less than 65% attendance under any circumstances will be detained in that subject and must re-register in the subsequent academic year.`,
      },
      {
        pageNumber: 2,
        text: `Grading System and SGPA/CGPA Calculation:
The evaluation system follows a 10-point scale:
- Grade 'O' (Outstanding): 90-100 marks (Grade Point 10)
- Grade 'A+' (Excellent): 80-89 marks (Grade Point 9)
- Grade 'A' (Very Good): 70-79 marks (Grade Point 8)
- Grade 'B+' (Good): 60-69 marks (Grade Point 7)
- Grade 'B' (Above Average): 50-59 marks (Grade Point 6)
- Grade 'F' (Fail): Below 40 marks (Grade Point 0)
To graduate with a B.Tech Honors degree, a candidate must earn a minimum CGPA of 8.5 with no backlogs and complete 18 additional specialized credits.`,
      },
    ],
  },
  {
    id: "doc_hostel_03",
    originalName: "Hostel_Rules_and_Campus_Facilities.txt",
    collectionName: "Hostel & Campus",
    collectionId: "col_hostel_03",
    fileType: "txt",
    pages: [
      {
        pageNumber: 1,
        text: `Hostel Accommodation & Campus Residence Regulations 2026.
Hostel Allotment & Fees:
- Single AC Room: ₹1,10,000 per academic year (including electricity & WiFi).
- Double Sharing Non-AC Room: ₹75,000 per academic year.
- Triple Sharing Non-AC Room: ₹60,000 per academic year.
- Mess Fee: ₹42,000 per year covering 4 meals a day (Breakfast, Lunch, Evening Snacks, and Dinner with both Vegetarian and Non-Vegetarian options).
Curfew Timings: All hostel residents must return to their respective hostels by 9:30 PM on weekdays and 10:30 PM on weekends. Night-outs require prior biometric digital approval from parents via the Campus ERP portal.`,
      },
      {
        pageNumber: 2,
        text: `Campus Facilities & Amenities:
The central library is open 24/7 during mid-term and end-term exam periods, and from 8:00 AM to 10:00 PM on regular days. It houses over 85,000 print volumes, IEEE/ACM digital access, and 50 dedicated high-speed terminals.
Sports Complex: Features an Olympic-sized swimming pool, indoor badminton courts, synthetic basketball court, and gymnasium open from 6:00 AM to 9:00 PM under certified trainers.`,
      },
    ],
  },
  {
    id: "doc_placements_04",
    originalName: "Training_and_Placements_Report_2025_26.txt",
    collectionName: "Placements & Internships",
    collectionId: "col_placements_04",
    fileType: "txt",
    pages: [
      {
        pageNumber: 1,
        text: `Centre for Career Development & Placements Annual Report.
Placement Statistics 2025-2026:
- Highest International Package: ₹54.5 LPA (Offered by Tier-1 Cloud & AI Tech).
- Highest Domestic Package: ₹44.0 LPA.
- Average Package for CSE/IT: ₹12.8 LPA.
- Overall College Average Package: ₹8.6 LPA.
- Total Recruiters Visited: 180+ companies including Microsoft, Google, Amazon, TCS Digital, Infosys, Deloitte, Qualcomm, and Goldman Sachs.
Placement Eligibility: Students must have a minimum CGPA of 6.5 with zero active backlogs at the start of the 7th semester to register with the Training and Placement Cell.`,
      },
    ],
  },
  {
    id: "doc_scholarships_05",
    originalName: "Scholarship_and_Fee_Concession_Schemes.txt",
    collectionName: "Scholarships & Financial Aid",
    collectionId: "col_scholarships_05",
    fileType: "txt",
    pages: [
      {
        pageNumber: 1,
        text: `Scholarship Policies and Financial Aid Schemes 2026:
1. Chancellor's Merit Scholarship: 100% tuition fee waiver for top 10 rank holders in national entrance tests or 10+2 scores above 95%.
2. Dean's Academic Excellence Award: 50% tuition waiver for semester toppers with CGPA >= 9.5.
3. Sports Scholarship: 25% to 75% fee concession for state and national level medalists.
4. Need-Based Financial Assistance: Up to 50% fee concession for students whose family annual income is below ₹3,00,000.
Application deadline for scholarships is within 30 days of the start of the odd semester.`,
      },
    ],
  },
];

export const seedInitialData = async (isMongoConnected = false) => {
  let successfulChunks = 0;
  
  try {
    // 1. Always seed vector store chunks directly
    const vectorItems = [];
    for (const docData of DEFAULT_DOCUMENTS) {
      const texts = docData.pages.map((p) => p.text);
      
      try {
        const embeddings = await generateBatchEmbeddings(texts);

        docData.pages.forEach((p, idx) => {
          vectorItems.push({
            documentId: docData.id,
            documentName: docData.originalName,
            collectionId: docData.collectionId,
            collectionName: docData.collectionName,
            content: p.text,
            chunkIndex: idx,
            pageNumber: p.pageNumber,
            tokenCount: Math.ceil(p.text.length / 4),
            embedding: embeddings[idx],
          });
        });
      } catch (embError) {
        console.error(`❌ Failed to generate embeddings for ${docData.originalName}:`, embError.message);
      }
    }

    if (vectorItems.length > 0) {
      try {
        await vectorStore.addChunks(vectorItems);
        successfulChunks = vectorItems.length;
        console.log(`✅ Vector Store initialized with ${successfulChunks} college knowledge chunks.`);
      } catch (storeError) {
        console.error("❌ Vector Store addChunks failed:", storeError.message);
        throw new Error(`Vector Store add failed: ${storeError.message}`);
      }
    } else {
      console.warn("⚠️  No chunks were generated for vector store.");
    }

    // 2. If MongoDB is connected, persist records to Mongo collections
    if (isMongoConnected) {
      try {
        const adminExists = await User.findOne({ email: "admin@college.edu" });
        if (!adminExists) {
          await User.create({
            name: "Campus Administrator",
            email: "admin@college.edu",
            password: "adminpassword123",
            role: "admin",
          });
        }

        const studentExists = await User.findOne({ email: "student@college.edu" });
        if (!studentExists) {
          await User.create({
            name: "Alex Johnson (Student)",
            email: "student@college.edu",
            password: "studentpassword123",
            role: "student",
          });
        }

        const collectionMap = {};
        for (const col of DEFAULT_COLLECTIONS) {
          let existingCol = await Collection.findOne({ name: col.name });
          if (!existingCol) {
            existingCol = await Collection.create({
              name: col.name,
              description: col.description,
              department: col.department,
              icon: col.icon,
            });
          }
          collectionMap[col.name] = existingCol._id;
        }

        const adminUser = await User.findOne({ role: "admin" });
        const adminId = adminUser ? adminUser._id : null;

        for (const docData of DEFAULT_DOCUMENTS) {
          let doc = await Document.findOne({ originalName: docData.originalName });
          const collectionId = collectionMap[docData.collectionName] || null;

          if (!doc) {
            doc = await Document.create({
              filename: docData.originalName,
              originalName: docData.originalName,
              fileType: docData.fileType,
              fileSize: 1024 * 12,
              collectionId,
              collectionName: docData.collectionName,
              status: "PROCESSED",
              chunkCount: docData.pages.length,
              uploadedBy: adminId,
            });

            const chunkDocs = [];
            const texts = docData.pages.map((p) => p.text);
            const embeddings = await generateBatchEmbeddings(texts);

            docData.pages.forEach((p, idx) => {
              chunkDocs.push({
                documentId: doc._id,
                documentName: doc.originalName,
                collectionId,
                collectionName: docData.collectionName,
                content: p.text,
                chunkIndex: idx,
                pageNumber: p.pageNumber,
                tokenCount: Math.ceil(p.text.length / 4),
                embedding: embeddings[idx],
              });
            });

            await DocumentChunk.insertMany(chunkDocs);
          }
        }
        
        console.log("✅ MongoDB seed data persisted successfully.");
      } catch (mongoError) {
        console.warn("⚠️  MongoDB seeding failed (non-critical):", mongoError.message);
        // Non-critical error - vector store is still functional
      }
    }

    return { chunkCount: successfulChunks, success: true };
  } catch (error) {
    console.error("❌ Critical error in seedInitialData:", error.message);
    return { chunkCount: successfulChunks, success: false, error: error.message };
  }
};
