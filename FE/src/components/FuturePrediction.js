import React, { useState, useContext } from "react";
import { Container, Row, Col, Button, Form } from "react-bootstrap";
import { Line } from "react-chartjs-2";
import Header from "./Header";
import { StateContext } from "./StateContext";
import * as tf from "@tensorflow/tfjs";

const FuturePrediction = () => {
  const { trainedModel, data, modelParams, futurePredictions, setFuturePredictions, futureChartData, setFutureChartData } = useContext(StateContext);

  const [futureSteps, setFutureSteps] = useState(2);
  const [isPaid, setIsPaid] = useState(false); // <- bloqueo por pago

  const handlePayment = async () => {
    try {
      const response = await fetch("http://localhost:9999/api/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: 1, // ejemplo: 1 EUR
          receiver: "https://ilp.interledger-test.dev/betotest", // receptor
        }),
      });

      const result = await response.json();
      if (result.success) {
        alert("✅ Pago exitoso. Ahora puedes predecir.");
        setIsPaid(true);
      } else {
        alert("❌ Error en el pago.");
      }
    } catch (err) {
      console.error(err);
      alert("⚠️ No se pudo procesar el pago.");
    }
  };

  const denormalize = (normalizedValue, min, max) => normalizedValue * (max - min) + min;

  const predictFuture = async () => {
    if (!isPaid) {
      alert("Debes pagar antes de predecir 🚨");
      return;
    }

    if (!trainedModel) {
      alert("No hay un modelo entrenado disponible.");
      return;
    }
    if (!data.normalizedData) {
      alert("No hay datos normalizados disponibles.");
      return;
    }

    const { normalizedData, min, max } = data;
    const windowSize = modelParams.windowSize;
    if (normalizedData.length < windowSize) {
      alert(`No hay suficientes datos para la ventana de tamaño ${windowSize}`);
      return;
    }

    let inputSequence = normalizedData.slice(-modelParams.windowSize).map((d) => d.normalizedPrice);
    const newFuturePredictions = [];

    for (let i = 0; i < futureSteps; i++) {
      const inputTensor = tf.tensor3d(inputSequence, [1, modelParams.windowSize, 1]);
      const prediction = trainedModel.predict(inputTensor);
      const predictedValue = prediction.dataSync()[0];
      newFuturePredictions.push(predictedValue);
      inputSequence = [...inputSequence.slice(1), predictedValue];
    }

    const denormalizedPredictions = newFuturePredictions.map((pred) => denormalize(pred, min, max));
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
          <Col md={4}>
            <Form.Group>
              <Form.Label>Pasos Futuros</Form.Label>
              <Form.Control
                type="number"
                value={futureSteps}
                onChange={(e) => setFutureSteps(Number(e.target.value))}
              />
            </Form.Group>
          </Col>
          <Col md={4} className="d-flex align-items-center">
            <Button variant="danger" onClick={handlePayment}>
              💳 Pagar para desbloquear
            </Button>
          </Col>
          <Col md={4} className="d-flex align-items-center">
            <Button
              variant="primary"
              disabled={!isPaid}
              onClick={predictFuture}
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
