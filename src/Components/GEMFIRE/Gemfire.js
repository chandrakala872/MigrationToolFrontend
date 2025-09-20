
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "../PipelineWizard.css";  
import GemfireConnection from "./GemfireConnection";
import CouchbaseConnection2 from "./CouchbaseConnection2";
import GemfireMapping from "./GemfireMapping"; // ✅ new component
 
const steps = [
  { title: "Gemfire Connection", description: "Connect to your Gemfire source database." },
  { title: "Couchbase Connection", description: "Connect to your Couchbase target database." },
  { title: "Gemfire Mapping", description: "Map Gemfire region to Couchbase collections." },
  { title: "Migration Progress", description: "Monitor migration progress." },
];
 
const Gemfire = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState("");
  const [gemfireConnected, setGemfireConnected] = useState(false);
  const [couchbaseConnected, setCouchbaseConnected] = useState(false);
 
  // validation per step
  const isStepValid = () => {
    if (currentStep === 0) return gemfireConnected;
    if (currentStep === 1) return couchbaseConnected;
    return true; // Step 2 (GemfireMapping) auto-handles validation internally
  };
 
  const nextStep = () => {
    if (isStepValid()) {
      setError("");
      setCurrentStep((prev) => prev + 1);
    } else {
      setError("⚠️ Please complete this step before continuing.");
    }
  };
 
  const prevStep = () => {
    setError("");
    setCurrentStep((prev) => (prev > 0 ? prev - 1 : prev));
  };
 
  const stepStatus = (index) =>
    index < currentStep ? "Completed" : index === currentStep ? "In Progress" : "Pending";
 
  return (
    <div className="wizard-container">
      <h1>GemFire to Couchbase</h1>
 
      {/* Progress bar */}
      <div className="progress-bar">
        <div
          className="progress-bar-fill"
          style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
        ></div>
      </div>
 
      {/* Step indicators */}
      <div className="step-indicators">
        {steps.map((step, index) => (
          <div key={index} className="step-indicator">
            <div
              className={`step-circle ${
                index === currentStep ? "active" : index < currentStep ? "completed" : ""
              }`}
            >
              {index + 1}
            </div>
            <span className="step-title">{step.title}</span>
            <span className="step-status">{stepStatus(index)}</span>
          </div>
        ))}
      </div>
 
      {/* Step content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.3 }}
          className="step-content"
        >
          <h2>{steps[currentStep].title}</h2>
          <p>{steps[currentStep].description}</p>
 
          {/* Step 1 - Gemfire Connection */}
          {currentStep === 0 && (
            <GemfireConnection onConnected={(success) => setGemfireConnected(success)} />
          )}
 
          {/* Step 2 - Couchbase Connection */}
          {currentStep === 1 && (
            <CouchbaseConnection2 onConnected={(success) => setCouchbaseConnected(success)} />
          )}
 
          {/* Step 3 - Gemfire Mapping */}
          {currentStep === 2 && <GemfireMapping />}
 
          {/* Step 4 - Migration progress */}
          {currentStep === 3 && (
            <div className="form">
              <p>Migration is in progress...</p>
              <div className="progress-simulation">
                <div className="progress-simulation-fill" style={{ width: "70%" }}></div>
              </div>
            </div>
          )}
 
          {error && <p className="error-message">{error}</p>}
        </motion.div>
      </AnimatePresence>
 
      {/* Navigation */}
      <div className="navigation">
        <button onClick={prevStep} disabled={currentStep === 0}>
          Back
        </button>
        {currentStep === steps.length - 1 ? (
          <button onClick={() => alert("Pipeline Completed!")}>Finish</button>
        ) : (
          <button onClick={nextStep}>Next</button>
        )}
      </div>
    </div>
  );
};
 
export default Gemfire;