// Import necessary modules
import {Schema, model} from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

// Define the schema for your data
const dataSchema = new Schema({

        index: {
            type: Number,
            required: true,
            min: 0
        },
        open: {
            type: Number,
            required: true
        },
        high: {
            type: Number,
            required: true
        },
        low: {
            type: Number,
            required: true
        },
        close: {
            type: Number,
            required: true
        },
        value: {
            type: Number,
            required: true,
            default: 0
        },
        time: {
            type: Number,
            required: true,
            index: true
        },
        formattedTime: {
            type: String,
            required: true,
        }
    },
    {
        timestamps: true,
        collection: 'quarterCandlesModel'
    });

// Add pagination plugin if needed
dataSchema.plugin(mongoosePaginate);

// Export the model
const quarterCandlesModel = model('quarterCandlesModel', dataSchema);

export default quarterCandlesModel;
