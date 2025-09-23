import React, { useState, useContext } from "react";
import { Container, Row, Col, Button, Form } from "react-bootstrap";
import { Line } from "react-chartjs-2";
import Header from "./Header";
import { StateContext } from "./StateContext";
import * as tf from "@tensorflow/tfjs";

const FuturePrediction = () => {
  const { trainedModel, data, modelParams } = useContext(StateContext);
  const { futurePredictions, setFuturePredictions } = useContext(StateContext);
  const { futureChartData, setFutureChartData } = useContext(StateContext);

  const [futureSteps, setFutureSteps] = useState(2);
  const [paid, setPaid] = useState(false);

  // Maneja el pago simulado
  const handlePay = async () => {
    try {
      const res = await fetch("http://localhost:9999/api/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const result = await res.json();

      if (result.link) {
        console.log("🔗 Link de autorización:", result.link);
        window.open(result.link, "_blank"); // abre en nueva pestaña

        // Simulación: confirmación tras 10s
        setTimeout(() => {
          alert("✅ Pago confirmado");
          setPaid(true); // desbloquea predicción
        }, 10000);
      }
    } catch (err) {
      console.error("Error en pago:", err);
      alert("Error en pago, pero lo forzamos como confirmado");
      setPaid(true);
    }
  };

  // Denormalización de valores
  const denormalize = (normalizedValue, min, max) =>
    normalizedValue * (max - min) + min;

  // Generar predicción
  const predictFuture = async () => {
    if (!trainedModel) {
      alert("No hay un modelo entrenado disponible.");
      return;
    }
    if (!data.normalizedData) {
      alert("No hay datos normalizados disponibles.");
      return;
    }

    const { normalizedData, min, max } = data;
    let inputSequence = normalizedData
      .slice(-modelParams.windowSize)
      .map((d) => d.normalizedPrice);

    const newFuturePredictions = [];
    for (let i = 0; i < futureSteps; i++) {
      const inputTensor = tf.tensor3d(inputSequence, [
        1,
        modelParams.windowSize,
        1,
      ]);
      const prediction = trainedModel.predict(inputTensor);
      const predictedValue = prediction.dataSync()[0];
      newFuturePredictions.push(predictedValue);
      inputSequence = [...inputSequence.slice(1), predictedValue];
    }

    const denormalizedPredictions = newFuturePredictions.map((pred) =>
      denormalize(pred, min, max)
    );

    const lastDate = new Date(data.rawData[data.rawData.length - 1].date);
    const futureDates = Array.from({ length: futureSteps }, (_, i) => {
      const date = new Date(lastDate);
      date.setDate(date.getDate() + i + 1);
      return date.toISOString().split("T")[0];
    });

    const chartDataLocal = {
      labels: futureDates,
      datasets: [
        {
          label: "Predicciones Futuras",
          data: denormalizedPredictions,
          borderColor: "rgb(255, 99, 132)",
          borderWidth: 1,
        },
      ],
    };

    setFuturePredictions(denormalizedPredictions);
    setFutureChartData(chartDataLocal);
  };

  return (
    <Container fluid>
      <Header />
      <Container className="mt-5">
        <Row className="mb-4">
          <Col>
            <h2 className="text-center">Predicción Futura</h2>
          </Col>
        </Row>
        <Row className="mb-4">
          <Col md={6}>
            <Form.Group>
              <Form.Label>Pasos Futuros</Form.Label>
              <Form.Control
                type="number"
                value={futureSteps}
                onChange={(e) => setFutureSteps(Number(e.target.value))}
                disabled={!paid} // 🔒 bloqueado si no pagó
              />
            </Form.Group>
          </Col>
          <Col md={6} className="d-flex align-items-center gap-2">
            <Button
              variant="danger"
              onClick={handlePay}
              className="future-prediction-button"
            >
              💳 Pagar
            </Button>
            <Button
              variant="primary"
              onClick={predictFuture}
              disabled={!paid} // 🔒 solo habilitado tras pago
            >
              Predecir
            </Button>
          </Col>
        </Row>
        {futurePredictions.length > 0 && futureChartData && (
          <div style={{ height: "400px", width: "100%" }}>
            <Line
              data={futureChartData}
              options={{
                maintainAspectRatio: false,
                plugins: {
                  legend: { position: "top" },
                  title: { display: true, text: "Predicciones Futuras" },
                },
                scales: {
                  x: { title: { display: true, text: "Fechas" } },
                  y: { title: { display: true, text: "Valores Denormalizados" } },
                },
              }}
            />
          </div>
        )}
      </Container>
    </Container>
  );
};

export default FuturePrediction;
