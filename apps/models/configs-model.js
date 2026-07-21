import { Schema, model } from 'mongoose';

const configsSchema = new Schema(
  {
    lastMinCandleIndex: { type: Number, default: 0 },
    lastQuarterCandleIndex: { type: Number, default: 0 },
    lastChockCheckIndex: { type: Number, default: 0 },
    lastQChockCheckIndex: { type: Number, default: 0 },
    lastBosCheckIndex: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    collection: 'Configs'
  }
);

const ConfigModel = model('Config', configsSchema);

export default ConfigModel;
