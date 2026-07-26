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

const chockModelSchema = new Schema({
        type: { type: String, required: true },
        base: { type: timeSeriesDataSchema, required: false },
        break: { type: timeSeriesDataSchema, required: false },
        min: { type: timeSeriesDataSchema, required: false },
        max: { type: timeSeriesDataSchema, required: false },
        bullishCh: { type: timeSeriesDataSchema, required: false },
        bearishCh: { type: timeSeriesDataSchema, required: false },
        breakMin: { type: Boolean, default: false },
        breakMax: { type: Boolean, default: false }
    },
    {
        timestamps: true,
        collection: 'qChockModels'
    });

chockModelSchema.plugin(mongoosePaginate);

const qChockModels = model('qChockModels', chockModelSchema);

export default qChockModels;

