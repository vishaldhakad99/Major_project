import mongoose from 'mongoose';

const pointSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
      required: true,
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
      validate: {
        validator: (coords) =>
          Array.isArray(coords) &&
          coords.length === 2 &&
          coords[0] >= -180 &&
          coords[0] <= 180 &&
          coords[1] >= -90 &&
          coords[1] <= 90,
        message: 'Coordinates must be [longitude, latitude]',
      },
    },
  },
  { _id: false }
);

const wardSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: 30,
    },
    city: { type: String, default: 'Bhopal', trim: true },
    center: { type: pointSchema, required: true },
    population: { type: Number, default: 25000, min: 0 },
    description: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

wardSchema.index({ center: '2dsphere' });

export const Ward = mongoose.model('Ward', wardSchema);
export { pointSchema };
