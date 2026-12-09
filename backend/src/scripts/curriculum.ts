// npm run curriculum: adds the BBA, BCA, MBA and MCA curricula, semester headings and fee structures to the
// current database. Safe to run again: nothing is deleted or overwritten (see utils/curriculum.ts).
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { importCurriculum } from '../utils/curriculum.js';

await connectDB();
try { await importCurriculum(); } finally { await mongoose.disconnect(); }
