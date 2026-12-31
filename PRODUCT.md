# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Personas que imprimen recuerdos en una Canon SELPHY desde el ordenador y quieren montar varias fotografías en una sola hoja sin aprender a usar un editor gráfico. También podrán preparar el archivo desde un móvil.

## Product Purpose

Llevar al navegador el flujo de composiciones que resulta cómodo en la aplicación móvil de impresión: importar, elegir una plantilla, encuadrar, exportar o imprimir. El objetivo es que preparar una hoja sea sencillo y que el resultado tenga dimensiones explícitas.

## Positioning

Editor especializado en Canon SELPHY (enfoque confirmado por Iván), independiente de Canon. Combina plantillas de fotos con tamaños de papel SELPHY y calibración del recorte de impresión sin bordes. No es un controlador ni una aplicación oficial.

## Operating Context

El primer caso real es una CP1300 utilizada con un ordenador. Se observó pérdida lateral de varios milímetros en impresión sin bordes; la causa y cantidad exactas requieren calibración por configuración. No se ha validado físicamente el resto de modelos.

## Capabilities and Constraints

- Edición de composición en el navegador; importar imágenes del dispositivo, elegir entre 27 plantillas incluyendo cuadrícula configurable, encuadrar, girar y ajustar separaciones.
- Papel postal 148 × 100 mm y tarjeta 86 × 54 mm, ambas orientaciones; exportar JPG/PNG a 300 ppp nominales.
- Compensación manual e independiente por eje, formato y orientación; no asumir que 3 mm sean universales.
- Fotos procesadas localmente; sin cuenta, base de datos ni subida de imágenes. Solo se recuerda la calibración local.
- La impresión depende del diálogo del sistema, el driver, el papel y el ajuste sin bordes. No prometemos eliminar automáticamente todos los recortes.
- La compatibilidad de HEIC y otros formatos depende del navegador.

## Brand Commitments

SelphyBooth. Interfaz en español inicialmente. Nombre independiente; no usar logotipos de Canon ni sugerir afiliación.

## Evidence on Hand

El prototipo HTML local desarrollado con Iván es la base funcional y visual. El caso real de impresión y recorte motiva el ajuste de calibración. No hay métricas de adopción ni validación de otras impresoras. No publicar las fotos personales del prototipo.

## Product Principles

- Primero la composición: ver los cambios en tiempo real.
- Dimensiones y recortes comprensibles, con control del usuario.
- Sin barreras de cuenta o importación remota de fotos.
- Mejor una exportación fiable que prometer impresión directa no disponible.
