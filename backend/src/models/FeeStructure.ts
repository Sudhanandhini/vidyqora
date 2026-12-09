import type { AnyDoc } from '../types.js';
import mongoose from 'mongoose';

/**
 * Published fee structure of a programme for one session, e.g. BBA 2026-27 over 3 years.
 * Each component carries one amount per year; 0 means "not charged that year" (a one-time fee is charged in year 1 only).
 * Optional components (hostel, transport) are listed but kept out of the academic total.
 */
const componentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  amounts: { type: [Number], default: [] },
  optional: { type: Boolean, default: false },
  note: { type: String, trim: true },
}, { _id: false });

const feeStructureSchema = new mongoose.Schema({
  program: { type: String, required: true, trim: true, index: true },
  academicYear: { type: String, trim: true, default: '' }, // session label, e.g. 2026-27
  level: { type: String, trim: true },
  years: { type: Number, required: true, min: 1, max: 6 },
  components: { type: [componentSchema], default: [] },
  note: { type: String, trim: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

feeStructureSchema.index({ program: 1, academicYear: 1 }, { unique: true });

export default mongoose.model<AnyDoc>('FeeStructure', feeStructureSchema);
