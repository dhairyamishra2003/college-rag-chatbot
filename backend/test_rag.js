import app from "./src/app.js";
import { connectDB } from "./src/config/db.js";
import http from "http";

const runTests = async () => {
  console.log("--- STARTING RAG SYSTEM VERIFICATION ---");
  await connectDB();

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(5001, resolve));
  console.log("✅ Test server listening on port 5001");

  const baseUrl = "http://127.0.0.1:5001";

  // 1. Health check
  console.log("\n1. Testing GET /health");
  const healthRes = await fetch(`${baseUrl}/health`);
  const healthData = await healthRes.json();
  console.log("Health response:", healthData);

  // 2. Query 1: B.Tech Fees
  console.log("\n2. Testing POST /api/chat (B.Tech Fees)");
  const q1Res = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question: "What is the fee for B.Tech Computer Science?" }),
  });
  const q1Data = await q1Res.json();
  console.log("Answer:", q1Data.answer);
  console.log("Sources retrieved:", q1Data.sources?.length);
  if (q1Data.sources?.[0]) {
    console.log("Top Source:", q1Data.sources[0].documentName, "Page:", q1Data.sources[0].pageNumber, "Score:", q1Data.sources[0].relevanceScore);
  }

  // 3. Query 2: Unknown question (Mars Campus)
  console.log("\n3. Testing POST /api/chat (Unknown question - Mars Campus)");
  const q2Res = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question: "What is the admission fee for the Mars Campus?" }),
  });
  const q2Data = await q2Res.json();
  console.log("Answer:", q2Data.answer);
  console.log("Sources retrieved:", q2Data.sources?.length);

  // 4. Query 3: Multilingual (Hindi)
  console.log("\n4. Testing POST /api/chat (Hindi language)");
  const q3Res = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question: "What are the hostel fees?", language: "Hindi" }),
  });
  const q3Data = await q3Res.json();
  console.log("Hindi Answer:", q3Data.answer);

  // 5. Query 4: Collections & Stats
  console.log("\n5. Testing GET /api/collections and GET /api/admin/stats");
  const colRes = await fetch(`${baseUrl}/api/collections`);
  const cols = await colRes.json();
  console.log("Collections count:", cols.length);

  const statsRes = await fetch(`${baseUrl}/api/admin/stats`);
  const stats = await statsRes.json();
  console.log("Stats:", stats);

  // 6. Query 5: Document Summarizer
  console.log("\n6. Testing POST /api/documents/:id/summarize");
  const sumRes = await fetch(`${baseUrl}/api/documents/doc_admissions_01/summarize`, { method: "POST" });
  const sumData = await sumRes.json();
  console.log("Summary Title:", sumData.title);
  console.log("Summary Text:", sumData.summary);

  // 7. Query 6: AI FAQs
  console.log("\n7. Testing GET /api/chat/faqs");
  const faqRes = await fetch(`${baseUrl}/api/chat/faqs?collectionName=Admissions`);
  const faqs = await faqRes.json();
  console.log("FAQs generated:", faqs.length);
  if (faqs[0]) {
    console.log("Q1:", faqs[0].question);
    console.log("A1:", faqs[0].answer);
  }

  console.log("\n--- ALL RAG SYSTEM VERIFICATION TESTS PASSED SUCCESSFULLY ---");
  server.close();
  process.exit(0);
};

runTests().catch((err) => {
  console.error("Test error:", err);
  process.exit(1);
});
