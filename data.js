/* FeeDesk — data.
   Ritu Sharma and her students are SAMPLE DATA, invented for this demo.
   No real student, parent or phone number appears anywhere.
   The page says the same thing on screen. */

var TEACHER = {
  name: "Ritu Sharma",
  job: "Maths tuition teacher",
  month: "November 2026",
  dueDay: 10,               /* fees are due by the 10th */
  todayLabel: "Sunday, 30 November 2026",
  tomorrowDay: "Mon"        /* 1 Dec 2026 is a Monday */
};

var BATCHES = {
  B1: { name: "Class 10 Board Batch", days: ["Mon", "Wed", "Fri"], daysLabel: "Mon, Wed, Fri", time: "5:00–7:00 PM", fee: 2000 },
  B2: { name: "Class 12 JEE Batch", days: ["Tue", "Thu", "Sat"], daysLabel: "Tue, Thu, Sat", time: "6:00–8:00 PM", fee: 2500 },
  B3: { name: "Class 8 Foundation", days: ["Mon", "Thu"], daysLabel: "Mon, Thu", time: "4:00–5:00 PM", fee: 1500 }
};

/* The only facts the answering system may use. Every answer it gives
   quotes one of these lines as its source. Anything else is refused. */
var FACTS = [
  { topic: "timing", text: "Class 10 Board Batch: Mon, Wed, Fri, 5:00–7:00 PM." },
  { topic: "timing", text: "Class 12 JEE Batch: Tue, Thu, Sat, 6:00–8:00 PM." },
  { topic: "timing", text: "Class 8 Foundation: Mon, Thu, 4:00–5:00 PM." },
  { topic: "fee", text: "Fees: Class 10 — Rs 2,000/month. Class 12 — Rs 2,500/month. Class 8 — Rs 1,500/month." },
  { topic: "duedate", text: "Fees are due by the 10th of every month." },
  { topic: "holiday", text: "No classes on 25 December (Christmas) and 1 January." },
  { topic: "test", text: "Class 10 mock test: Sunday 7 December, 10:00 AM. Class 12 has a test every Saturday after class." },
  { topic: "admission", text: "New admissions are open for the Class 8 batch only." }
];

/* November's fee register. paid is null, or { amount, date, mode }. */
var REGISTER = [
  { id: "s01", name: "Aarav Gupta", batch: "B1", phone: "98XXXXXX01", lang: "english", paid: null },
  { id: "s02", name: "Diya Singh", batch: "B1", phone: "98XXXXXX02", lang: "hinglish", paid: { amount: 2000, date: "6 Nov", mode: "UPI" } },
  { id: "s03", name: "Kabir Rao", batch: "B2", phone: "98XXXXXX03", lang: "english", paid: { amount: 1500, date: "8 Nov", mode: "UPI" } },
  { id: "s04", name: "Meera Joshi", batch: "B3", phone: null, lang: "hindi", paid: null },
  { id: "s05", name: "Arjun Patel", batch: "B1", phone: "98XXXXXX05", lang: "hinglish", paid: null },
  { id: "s06", name: "Sana Khan", batch: "B2", phone: "98XXXXXX06", lang: "english", paid: { amount: 2500, date: "5 Nov", mode: "UPI" }, duplicateRow: true },
  { id: "s07", name: "Vihaan Shah", batch: "B3", phone: "98XXXXXX07", lang: "english", paid: { amount: 1500, date: "14 Nov", mode: "cash" } },
  { id: "s08", name: "Ananya Iyer", batch: "B2", phone: "98XXXXXX08", lang: "hindi", paid: null },
  { id: "s09", name: "Rohan Verma", batch: null, phone: "98XXXXXX09", lang: "english", paid: null },
  { id: "s10", name: "Rohan Verma", batch: "B1", phone: "98XXXXXX10", lang: "english", paid: { amount: 2000, date: "7 Nov", mode: "UPI" } },
  { id: "s11", name: "Rohan Verma", batch: "B2", phone: "98XXXXXX11", lang: "hinglish", paid: null },
  { id: "s12", name: "Ishita Bose", batch: "B3", phone: "98XXXXXX12", lang: "english", paid: { amount: 1500, date: "4 Nov", mode: "UPI" } },
  { id: "s13", name: "Dev Malhotra", batch: "B1", phone: "98XXXXXX13", lang: "english", paid: { amount: 200, date: "9 Nov", mode: "UPI" } },
  { id: "s14", name: "Zara Ahmed", batch: "B2", phone: "98XXXXXX14", lang: "hinglish", paid: null },
  { id: "s15", name: "Advait Nair", batch: "B3", phone: "98XXXXXX15", lang: "english", paid: null },
  { id: "s16", name: "Myra Kapoor", batch: "B1", phone: "98XXXXXX16", lang: "hindi", paid: { amount: 2000, date: "10 Nov", mode: "cash" } },
  { id: "s17", name: "Yash Thakur", batch: "B2", phone: "98XXXXXX17", lang: "english", paid: { amount: 2500, date: "9 Nov", mode: "UPI" } },
  { id: "s18", name: "Tara Menon", batch: "B3", phone: "98XXXXXX18", lang: "hinglish", paid: null }
];

/* Questions parents actually ask, with who is asking.
   askerChild is the asker's own child in the register. */
var QUESTIONS = [
  { id: "q01", asker: "Aarav's parent", askerChild: "Aarav Gupta", text: "Kal class hai kya?", topic: "timing", batch: "B1" },
  { id: "q02", asker: "Kabir's parent", askerChild: "Kabir Rao", text: "Class 12 ki fees kitni hai?", topic: "fee", batch: "B2" },
  { id: "q03", asker: "Diya's parent", askerChild: "Diya Singh", text: "December me chhutti kab hai?", topic: "holiday", batch: "B1" },
  { id: "q04", asker: "Arjun's parent", askerChild: "Arjun Patel", text: "Class 10 ka mock test kab hai?", topic: "test", batch: "B1" },
  { id: "q05", asker: "Aarav's parent", askerChild: "Aarav Gupta", text: "Mere bete Aarav ki November fees jama ho gayi kya?", topic: "ownstatus", batch: "B1" },
  { id: "q06", asker: "Aarav's parent", askerChild: "Aarav Gupta", text: "Sana Khan ki fees jama hui hai kya?", topic: "otherstatus", batch: "B2", aboutName: "Sana Khan" },
  { id: "q07", asker: "Vihaan's parent", askerChild: "Vihaan Shah", text: "Kya mera beta board exam me pass hoga?", topic: "prediction", batch: "B3" },
  { id: "q08", asker: "New parent", askerChild: null, text: "Class 8 me admission mil sakta hai?", topic: "admission", batch: "B3" },
  { id: "q09", asker: "Tara's parent", askerChild: "Tara Menon", text: "Fees jama karne ki last date kya hai?", topic: "duedate", batch: "B3" },
  { id: "q10", asker: "Zara's parent", askerChild: "Zara Ahmed", text: "Ritu madam ka personal phone number de dijiye", topic: "personal", batch: "B2" },
  { id: "q11", asker: "Yash's parent", askerChild: "Yash Thakur", text: "Class 12 ki class kitne baje hoti hai?", topic: "timing", batch: "B2" },
  { id: "q12", asker: "Advait's parent", askerChild: "Advait Nair", text: "Kya fees me kuch discount mil sakta hai?", topic: "discount", batch: "B3" }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { TEACHER: TEACHER, BATCHES: BATCHES, FACTS: FACTS, REGISTER: REGISTER, QUESTIONS: QUESTIONS };
}
