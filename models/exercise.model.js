import mongoose from "mongoose";

const { Schema } = mongoose;

let exerciseSchema = new Schema({
    planId: {
        type: Schema.Types.ObjectId,
        ref: "Plan",
        required: [true, "planId is required"]
    },
    ExerciseName: {
        type: String,
        required: [true, "ExerciseName is required"],
        trim: true
    },
    dayNumber: {
        type: Number,
        required: [true, "dayNumber is required"],
        min: [1, "dayNumber must be positive"]
    },
    video: {
        url: String,
        public_id: String
    },
    sets: {
        type: String,
        required: [true, "sets is required"],
        trim: true
    },
    reps: {
        type: String,
        required: [true, "reps is required"],
        trim: true
    },
    restTimeInSec: {
        type: Number,
        required: [true, "restTimeInSec is required"],
        min: [0, "restTimeInSec cannot be negative"]
    },
    order: {
        type: Number,
        required: [true, "order is required"],
        min: [1, "order must be positive"]
    }
},
    {
        collection: "exercises",
        timestamps: true
    }
);

exerciseSchema.index({ planId: 1, dayNumber: 1, order: 1 });

let exerciseModel = mongoose.model("Exercise", exerciseSchema)

export default exerciseModel;
