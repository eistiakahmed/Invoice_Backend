import mongoose, { Schema, Document } from 'mongoose';
import { MediaFileType } from '../common/types/enums';

export interface IMediaFile extends Document {
  id: string;
  businessId: string | mongoose.Types.ObjectId;
  fileType: MediaFileType;
  fileUrl: string;
  publicId: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: Date;
}

const MediaFileSchema = new Schema<IMediaFile>(
  {
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    fileType: { type: String, enum: Object.values(MediaFileType), required: true },
    fileUrl: { type: String, required: true },
    publicId: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

MediaFileSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const MediaFile = mongoose.model<IMediaFile>('MediaFile', MediaFileSchema);
