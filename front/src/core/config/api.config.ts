/**
 * URL base de la API REST (Spring Boot, puerto 8081). Usa el mismo host desde el que se abrió la página,
 * de modo que funcione igual en localhost, 127.0.0.1 o por la IP del equipo (otro notebook de la red).
 */
const host = typeof location !== 'undefined' && location.hostname ? location.hostname : 'localhost';
const protocolo = typeof location !== 'undefined' && location.protocol.startsWith('http') ? location.protocol : 'http:';

export const API_BASE = `${protocolo}//${host}:8081/api`;
