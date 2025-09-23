import React, { useState, useContext } from "react";
import { Container, Row, Col, Button, Form, Alert } from "react-bootstrap";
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
  const [recommendation, setRecommendation] = useState(null);

  // 🔗 Link fijo de simulación
  const paymentUrl =
    "https://auth.interledger-test.dev/interact/6aa15d5f-eb16-43fb-96db-f65b19e93d26/D23379075B826F1B?clientName=mvrtest&clientUri=https%3A%2F%2Filp.interledger-test.dev%2Fmvrtest";

  const handlePay = () => {
    window.open(paymentUrl, "_blank"); // abre link en navegador
    alert("Redirigido al sistema de pago. Una vez aceptes, regresa aquí.");
    setPaid(true); // simulamos pago confirmado
  };

  const denormalize = (normalizedValue, min, max) =>
    normalizedValue * (max - min) + min;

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

    // Denormalizar predicciones
    const denormalizedPredictions = newFuturePredictions.map((pred) =>
      denormalize(pred, min, max)
    );

    // Generar fechas futuras
    const lastDate = new Date(data.rawData[data.rawData.length - 1].date);
    const futureDates = Array.from({ length: futureSteps }, (_, i) => {
      const date = new Date(lastDate);
      date.setDate(date.getDate() + i + 1);
      return date.toISOString().split("T")[0];
    });

    // Actualizar la gráfica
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

    // 📊 Lógica de recomendación
    if (denormalizedPredictions.length > 1) {
      const first = denormalizedPredictions[0];
      const last = denormalizedPredictions[denormalizedPredictions.length - 1];
      const diff = ((last - first) / first) * 100; // variación %

      if (diff > 2) {
        setRecommendation({
          type: "success",
          text: "Recomendación: Comprar 📈",
        });
      } else if (diff < -2) {
        setRecommendation({
          type: "danger",
          text: "Recomendación: Vender 📉",
        });
      } else {
        setRecommendation({
          type: "warning",
          text: "Recomendación: Mantener 🤝",
        });
      }
    }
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
                disabled={!paid} // bloqueado hasta pagar
              />
            </Form.Group>
          </Col>
          <Col md={6} className="d-flex align-items-center gap-2">
            <Button variant="danger" onClick={handlePay}>
              💳 Pagar
            </Button>
            <Button variant="primary" onClick={predictFuture} disabled={!paid}>
              Predecir
            </Button>
          </Col>
        </Row>

        {paid && (
          <Alert variant="success" className="text-center">
            ✅ Pago confirmado. Ahora puedes predecir.
          </Alert>
        )}

        {futurePredictions.length > 0 && futureChartData && (
          <>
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

            {recommendation && (
              <Alert
                variant={recommendation.type}
                className="text-center mt-4"
              >
                {recommendation.text}
              </Alert>
            )}
          </>
        )}
      </Container>
    </Container>
  );
};

export default FuturePrediction;
