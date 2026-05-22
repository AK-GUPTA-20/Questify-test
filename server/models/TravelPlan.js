import mongoose from 'mongoose';

const routeSchema = new mongoose.Schema({
  name:           String,
  steps:          [String],
  cost:           String,
  duration:       String,
  comfortScore:   Number,
  pros:           [String],
  cons:           [String],
  highlightStops: [String],
  whyRecommended: String,
}, { _id: false });

const stopSchema = new mongoose.Schema({
  name:               String,
  type:               { type: String, enum: ['food','fuel','scenic','rest','attraction','hotel','emergency'] },
  description:        String,
  distanceFromSource: String,
  estimatedStopTime:  String,
  rating:             Number,
  isMustVisit:        Boolean,
}, { _id: false });

const segmentSchema = new mongoose.Schema({
  from:     String,
  to:       String,
  mode:     { type: String, enum: ['drive','transit','walk','fly','ferry'] },
  distance: String,
  duration: String,
  cost:     String,
  notes:    String,
}, { _id: false });

const accommodationSchema = new mongoose.Schema({
  name:          String,
  type:          String,
  pricePerNight: String,
  tier:          String,
}, { _id: false });

const emergencyContactSchema = new mongoose.Schema({
  type:   String,
  number: String,
  area:   String,
}, { _id: false });

const localPhraseSchema = new mongoose.Schema({
  phrase:      String,
  translation: String,
  phonetic:    String,
}, { _id: false });

const travelPlanSchema = new mongoose.Schema({
  sessionId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Session', required: true, unique: true },
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  source:      { type: String, required: true },
  destination: { type: String, required: true },
  budgetType:  { type: String, enum: ['cheap','medium','comfort'], default: 'medium' },
  travelMode:  { type: String, enum: ['drive','transit','walk','fly'], default: 'drive' },
  departureDate: String,
  travelers:     { type: Number, default: 1 },
  preferences:   [String],

  // --- Richer Input ---
  returnDate:  String,
  isRoundTrip: { type: Boolean, default: false },
  passengersBreakdown: {
    adults:   { type: Number, default: 1 },
    children: { type: Number, default: 0 },
    seniors:  { type: Number, default: 0 },
  },

  // --- Routes ---
  cheapestRoute:       routeSchema,
  fastestRoute:        routeSchema,
  recommendedRoute:    routeSchema,
  overallComfortScore: { type: Number, min: 1, max: 10 },
  mapEmbedUrl:         String,

  // --- Enhanced Budget ---
  budgetBreakdown: {
    transport:     String,
    food:          String,
    accommodation: String,
    misc:          String,
    total:         String,
    perPerson:     String,
    currency:      { type: String, default: 'INR' },
  },
  priceAlerts: [String],

  // --- Enhanced Stops & Segments ---
  stops:    [stopSchema],
  segments: [segmentSchema],

  // --- Tips & Advisory ---
  tips:            [String],
  weatherAdvisory: String,
  packingList:     [String],
  visaInfo:        String,

  // --- Accommodation ---
  accommodation: [accommodationSchema],

  // --- Comfort Score Breakdown ---
  comfortScoreBreakdown: {
    safetyRating:     Number,
    roadQuality:      Number,
    convenienceScore: Number,
    overallScore:     Number,
  },

  // --- Emergency & Local ---
  emergencyContacts: [emergencyContactSchema],
  localPhrases:      [localPhraseSchema],

  // --- Trip Status ---
  tripStatus: {
    type: String,
    enum: ['planned','ongoing','completed','cancelled'],
    default: 'planned',
  },
  actualDepartureDate: Date,
  tripRating:          { type: Number, min: 1, max: 5 },
  tripReview:          String,
}, { timestamps: true });

// ─── Indexes ─────────────────────────────────────────────────────────────────
travelPlanSchema.index({ sessionId: 1 }, { unique: true });
travelPlanSchema.index({ userId: 1, tripStatus: 1 });
travelPlanSchema.index({ source: 1, destination: 1 });

export default mongoose.model('TravelPlan', travelPlanSchema);
