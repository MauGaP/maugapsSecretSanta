# Secret Santa Application

Organiza un sorteo de Amigo Invisible y muestra los resultados en una tabla: quién regala y a quién.

## Ejecutar en local

El sorteo funciona en el navegador, sin servidor de correo ni credenciales.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Abre http://localhost:8080.

## Uso

1. Introduce al menos dos nombres distintos.
2. Opcionalmente, indica a quién no puede regalar cada participante, separando los nombres por comas.
3. Pulsa **Realizar sorteo** para mostrar la tabla de resultados.
4. En el gráfico, las flechas indican quién regala a quién. Arrastra los nombres para reorganizarlo o selecciona uno para destacar sus conexiones. También puedes enfocar los nombres con Tab y moverlos con las flechas del teclado (Mayús acelera el movimiento).
5. Usa **Ordenar en círculo** para recuperar la distribución inicial. Las posiciones se guardan al recargar la misma pestaña. Mover los nombres no cambia las asignaciones.
6. Puedes pulsarlo de nuevo para realizar otro sorteo; el resultado puede coincidir con el anterior.

Cada persona regala a otra y recibe exactamente un regalo. El sorteo respeta las exclusiones e informa si no existe una solución. Todos los resultados son visibles en pantalla.

Los participantes y el último sorteo se conservan al recargar la misma pestaña mediante `sessionStorage`. Editar, añadir o borrar participantes invalida el resultado anterior. **Borrar todos** limpia el sorteo y el formulario.

La interfaz está disponible en español e inglés.

## Código de correo anterior

El backend de Node.js y los scripts anteriores se conservan como referencia, pero la interfaz actual no los utiliza ni envía correos.
