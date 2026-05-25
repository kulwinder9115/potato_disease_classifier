import React, { useState, useEffect } from "react";

import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Card,
  CardContent,
  Grid,
  Button,
  CircularProgress,
} from "@material-ui/core";

import { makeStyles } from "@material-ui/core/styles";
import { DropzoneArea } from "material-ui-dropzone";
import Clear from "@material-ui/icons/Clear";
import bg from "./bg.png";

const axios = require("axios").default;

/* ---------------- DISEASE DATA ---------------- */

const diseaseInfo = {
  Potato___Early_blight: {
    title: "Early Blight",
    description: "Fungal infection affecting potato leaves and reducing yield.",
    symptoms: "Brown spots, yellow rings, leaf drying",
    issues: "Reduces photosynthesis and crop yield",
    prevention: "Use resistant seeds, avoid overwatering",
    treatment: "Apply fungicide early and remove infected leaves",
  },

  Potato___Late_blight: {
    title: "Late Blight",
    description: "Severe fast-spreading potato leaf disease.",
    symptoms: "Dark patches, mold growth, stem rot",
    issues: "Can destroy entire potato crop within days",
    prevention: "Improve airflow and drainage",
    treatment: "Immediate fungicide + remove infected plants",
  },

  Potato___healthy: {
    title: "Healthy Leaf",
    description: "Potato plant is healthy and disease-free.",
    symptoms: "Green leaves, strong growth",
    issues: "No issues detected",
    prevention: "Maintain soil nutrition and proper watering",
    treatment: "No treatment required",
  },
};

/* ---------------- STYLES ---------------- */

const useStyles = makeStyles(() => ({
  root: {
    minHeight: "100vh",
    backgroundImage: `url(${bg})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  },

  overlay: {
    minHeight: "100vh",
    background: "rgba(0,0,0,0.72)",
  },

  /* ---------------- LANDING ---------------- */

  entry: {
    height: "90vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    color: "white",
    textAlign: "center",
  },

  entryTitle: {
    fontSize: "56px",
    fontWeight: "900",
  },

  entrySub: {
    fontSize: "16px",
    opacity: 0.85,
    maxWidth: "600px",
    marginTop: "10px",
  },

  chipRow: {
    marginTop: "15px",
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
    justifyContent: "center",
  },

  chip: {
    background: "rgba(255,255,255,0.12)",
    padding: "6px 12px",
    borderRadius: "20px",
    fontSize: "12px",
  },

  glowButton: {
    marginTop: "25px",
    padding: "12px 30px",
    fontWeight: "bold",
    color: "white",
    background: "linear-gradient(135deg,#00c853,#1b5e20)",
    borderRadius: "12px",
  },

  /* ---------------- DASHBOARD ---------------- */

  appbar: {
    background: "rgba(0,0,0,0.85)",
    backdropFilter: "blur(10px)",
  },

  card: {
    width: "100%",
    maxWidth: 1200,
    margin: "auto",
    borderRadius: "16px",
    background: "#111",
    color: "white",
  },

  footer: {
    textAlign: "center",
    color: "white",
    marginTop: "20px",
    fontSize: "12px",
    opacity: 0.8,
  },
}));

/* ---------------- COMPONENT ---------------- */

export const ImageUpload = () => {
  const classes = useStyles();

  const [started, setStarted] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const sendFile = async (file) => {
    setLoading(true);
    setData(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post(
        "http://localhost:8000/predict",
        formData
      );
      setData(res.data);
    } catch {
      setData({ class: "Error", confidence: 0 });
    }

    setLoading(false);
  };

  useEffect(() => {
    if (!file) return;

    const url = URL.createObjectURL(file);
    setPreview(url);
    sendFile(file);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  const onSelectFile = (files) => {
    if (files?.length) setFile(files[0]);
  };

  const clear = () => {
    setFile(null);
    setPreview(null);
    setData(null);
  };

  const predictedLabel = data?.class;
  const confidence = data?.confidence
    ? (data.confidence * 100).toFixed(2)
    : 0;

  const info = diseaseInfo[predictedLabel];

  const health =
    predictedLabel === "Potato___healthy"
      ? "Excellent 🌱"
      : confidence > 70
      ? "Moderate ⚠️"
      : "Poor 🚨";

  return (
    <div className={classes.root}>
      <div className={classes.overlay}>

        {/* TOP BAR */}
        <AppBar position="static" className={classes.appbar}>
          <Toolbar>
            <Typography variant="h6">
              🥔 Smart Potato Leaf Disease AI System
            </Typography>
          </Toolbar>
        </AppBar>

        <Container>

          {/* ---------------- LANDING ---------------- */}
          {!started && (
            <div className={classes.entry}>

              <Typography className={classes.entryTitle}>
                AI Potato Leaf Disease Detection
              </Typography>

              <Typography className={classes.entrySub}>
                Detect potato leaf diseases instantly using AI model trained on agricultural datasets.
              </Typography>

              <div className={classes.chipRow}>
                <span className={classes.chip}>🥔 Potato Only</span>
                <span className={classes.chip}>⚡ Fast AI Scan</span>
                <span className={classes.chip}>📊 Disease Report</span>
              </div>

              <Button
                className={classes.glowButton}
                onClick={() => setStarted(true)}
              >
                Enter Dashboard
              </Button>

            </div>
          )}

          {/* ---------------- DASHBOARD ---------------- */}
          {started && (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                minHeight: "80vh",
                paddingTop: "20px",
              }}
            >
              <Card className={classes.card}>

                {!preview && (
                  <CardContent>
                    <DropzoneArea
                      acceptedFiles={["image/*"]}
                      dropzoneText="Upload potato leaf image"
                      onChange={onSelectFile}
                    />
                  </CardContent>
                )}

                {loading && (
                  <CardContent style={{ textAlign: "center" }}>
                    <CircularProgress />
                    <Typography>Analyzing...</Typography>
                  </CardContent>
                )}

                {data && info && (
                  <CardContent>

                    {/* 🔥 SILVER GLASS HEADER */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        marginBottom: "18px",
                      }}
                    >
                      <div
                        style={{
                          background: "rgba(255,255,255,0.06)",
                          border: "1px solid rgba(255,255,255,0.18)",
                          padding: "16px 22px",
                          borderRadius: "16px",
                          textAlign: "center",
                          minWidth: "280px",

                          backdropFilter: "blur(10px)",
                          WebkitBackdropFilter: "blur(10px)",

                          boxShadow: "0 6px 18px rgba(0,0,0,0.35)",
                        }}
                      >
                        <Typography
                          style={{
                            fontSize: 22,
                            fontWeight: 700,
                            color: "rgba(255,255,255,0.92)",
                          }}
                        >
                          {info.title}
                        </Typography>

                        <Typography
                          style={{
                            fontSize: 13,
                            opacity: 0.75,
                            marginTop: "4px",
                            color: "rgba(255,255,255,0.75)",
                          }}
                        >
                          Confidence: {confidence}%
                        </Typography>

                        <div
                          style={{
                            height: 6,
                            background: "rgba(255,255,255,0.10)",
                            borderRadius: "10px",
                            marginTop: "10px",
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              width: `${confidence}%`,
                              height: "100%",
                              background:
                                confidence > 75
                                  ? "linear-gradient(90deg,#cfcfcf,#9e9e9e)"
                                  : confidence > 50
                                  ? "linear-gradient(90deg,#cfd8dc,#90a4ae)"
                                  : confidence > 25
                                  ? "linear-gradient(90deg,#eceff1,#b0bec5)"
                                  : "linear-gradient(90deg,#bdbdbd,#8d8d8d)",
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* GRID */}
                    <Grid container spacing={2}>

                      <Grid item xs={12} md={4}>
                        <img
                          src={preview}
                          style={{
                            width: "95%",
                            borderRadius: "12px",
                            display: "block",
                            margin: "auto",
                          }}
                        />
                      </Grid>

                      <Grid item xs={12} md={8}>
                        <Block title="Description" text={info.description} />
                        <Block title="Symptoms" text={info.symptoms} />
                        <Block title="Issues" text={info.issues} />
                        <Block title="Prevention" text={info.prevention} />
                        <Block title="Treatment" text={info.treatment} />
                        <Block title="Health Status" text={health} />
                      </Grid>

                    </Grid>

                    <Button
                      onClick={clear}
                      fullWidth
                      style={{
                        marginTop: 15,
                        background: "#1b5e20",
                        color: "white",
                      }}
                      startIcon={<Clear />}
                    >
                      Scan Another Leaf
                    </Button>

                  </CardContent>
                )}

              </Card>
            </div>
          )}

          <div className={classes.footer}>
            Smart Potato Leaf Disease AI System
          </div>

        </Container>
      </div>
    </div>
  );
};

/* ---------------- BLOCK ---------------- */

const Block = ({ title, text }) => {
  const colorMap = {
    Description: "#64b5f6",
    Symptoms: "#ffb74d",
    Prevention: "#ba68c8",
    Issues: "#ef5350",
    "Health Status": "#4caf50",
  };

  return (
    <div
      style={{
        background: "rgba(255,255,255,0.04)",
        padding: "12px",
        borderRadius: "12px",
        marginBottom: "10px",
        borderLeft: `4px solid ${colorMap[title] || "#fff"}`,
      }}
    >
      <b style={{ color: colorMap[title] || "#fff" }}>{title}</b>
      <p style={{ margin: 0, fontSize: "13px", opacity: 0.85 }}>
        {text}
      </p>
    </div>
  );
};