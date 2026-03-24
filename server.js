const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require ('cors');

const app = express();
app.use(express.json());
app.use(cors());

// 1. A ROTA HTTP TRADICIONAL (Simular consulta de histórico)
app.get('/historico', (req, res) => {
    console.log('Recebida requisição HTTP GET para histórico');
    res.json({
        status: 'OK',
        dados: [ // Usar colchetes [] para arrays
            { hora: '10:00', nivel: 1.2 }, // Usar ponto . para decimais
            { hora: '10:15', nivel: 1.3 },
            { hora: '10:30', nivel: 1.5 }
        ]
    });
});

// CRIANDO O SERVIDOR HTTP PARA EXPRESS E WEBSOCKET
const server = http.createServer(app);
const wss = new WebSocket.Server({ server }); // Chaves corrigidas aqui

// 2. CONEXÃO WEBSOCKET 
wss.on('connection', (ws) => {
    console.log('Dashboard de enchente conectado via WebSocket');

    // SIMULAÇÃO: ENVIANDO DADOS PARA O DASHBOARD A cada 3 segundos
    const intervalo = setInterval(() => {
        const nivelSimulado = (Math.random() * 5).toFixed(2); // Ajustado para simular até 5 metros
        
        const payload = JSON.stringify({
            tipo: 'TELEMETRIA_REALTIME',
            valor: nivelSimulado,
            timeStamp: new Date().toLocaleTimeString('pt-BR')
        });

        // Verifica se a conexão ainda está aberta antes de enviar
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(payload);
        }
    }, 3000);

    ws.on('close', () => {
        console.log('Cliente desconectado');
        clearInterval(intervalo);
    });
});

// INICIALIZAÇÃO DO SERVIDOR
const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
    console.log(`WebSocket rodando no mesmo endereço (ws://localhost:${PORT})`);
});