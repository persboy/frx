import { Schema, model } from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

const timeSeriesDataSchema = new Schema({
    index: { type: Number, required: true },
    open: { type: Number, required: true },
    high: { type: Number, required: true },
    low: { type: Number, required: true },
    close: { type: Number, required: true },
    time: { type: Number, required: true, index: true },
    formattedTime: { type: String, required: true, index: true }
}, { _id: false });

const fvgSchema = new Schema({
    type: { type: String, required: true },
    index: { type: Number, default: 0 },
    high: { type: Number, default: 0 },
    low: { type: Number, default: 0 },
    time: { type: Number, default: 0 },
    use: { type: Boolean, default: false },
    formattedTime: { type: String, required: true, index: true }
}, { _id: false });

const bosDatabaseSchema = new Schema(
    {
        type: { type: String, required: true, index: true },
        open: timeSeriesDataSchema,
        update: timeSeriesDataSchema,
        close: timeSeriesDataSchema,
        min: timeSeriesDataSchema,
        max: timeSeriesDataSchema,
        percents50: { type: Number, default: 0 },
        standard: { type: Boolean, default: true },
        return: { type: Boolean, default: false },
        isMatched: { type: Boolean, default: false },
        fvgs: { type: [fvgSchema], default: [] }
    },
    {
        timestamps: true,
        collection: 'BosModel'
    }
);

bosDatabaseSchema.plugin(mongoosePaginate);

const BosModel = model('BosModel', bosDatabaseSchema);

export default BosModel;
