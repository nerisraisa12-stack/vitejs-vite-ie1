import React, { useState, useRef, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { 
  Upload, 
  FileSpreadsheet, 
  Printer, 
  ChevronLeft,
  RefreshCw, 
  FileText 
} from 'lucide-react';

interface OPItem {
  id: string;
  cantidad: number;
  descripcion: string;
  abbrev: string;
  detail: string;
}

interface OPData {
  cliente: string;
  cotizacion: string;
  ordenCompra: string;
  fechaEmision: string;
  opNumber: string;
  fechaPromesa: string;
  requierePlanos: boolean; 
  items: OPItem[];
}

interface OrdenesProduccionProps {
  user?: { email: string; role: string; name: string };
  onBackToMenu: () => void;
}

export const OrdenesProduccion: React.FC<OrdenesProduccionProps> = ({ onBackToMenu }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  // 1. Estado inicial limpio con strings estáticos para evitar re-calculados en el render
  const [opData, setOpData] = useState<OPData>({
    cliente: '',
    cotizacion: '',
    ordenCompra: '',
    fechaEmision: '', 
    opNumber: '',
    fechaPromesa: '',
    requierePlanos: false,
    items: []
  });

  // 2. Seteamos la fecha por defecto de forma segura una sola vez al montar el componente
  useEffect(() => {
    setOpData(prev => ({
      ...prev,
      fechaEmision: new Date().toISOString().split('T')[0]
    }));
  }, []);

  const abbrevMappings = [
    { key: 'ITA', label: 'Interruptor de Transferencia Automático', patterns: ['transferencia automatico', 'transferencia automatica', 'transferencia automático', 'transferencia automática', 'ita'] },
    { key: 'EB', label: 'Enclosed Breaker', patterns: ['enclosed breaker', 'enclosed', 'eb'] },
    { key: 'PB', label: 'Panelboard', patterns: ['panelboard', 'panel board', 'pb'] },
    { key: 'SB', label: 'Switchboard', patterns: ['switchboard', 'switch board', 'sb'] },
    { key: 'SD', label: 'Seccionadora', patterns: ['seccionadora', 'sd'] },
    { key: 'ES', label: 'Estructuras', patterns: ['estructura', 'estructuras'] },
    { key: 'ITM', label: 'Interruptor de Transferencia Manual', patterns: ['transferencia manual', 'itm'] },
    { key: 'CCI', label: 'Centro de Control de Iluminación', patterns: ['control de iluminacion', 'control de iluminación', 'centro de control de iluminacion', 'cci'] },
    { key: 'ARR', label: 'Arrancadores de motores', patterns: ['arrancador de motor', 'arrancadores de motores'] },
    { key: 'CCM', label: 'Centro de Control de Motores', patterns: ['control de motores', 'centro de control de motores', 'ccm'] },
    { key: 'GB', label: 'Gabinete de Batería', patterns: ['gabinete de bateria', 'gabinete de batería', 'gb'] },
    { key: 'GM', label: 'Gabinete Metálico', patterns: ['gabinete metalico', 'gabineteBoot', 'gabinete métallique', 'gabinete metálico', 'gm'] },
    { key: 'MDM', label: 'Módulo de Medición', patterns: ['modulo de medicion', 'módulo de medición', 'mdm'] },
    { key: 'MDT', label: 'Módulo de Transferencia', patterns: ['modulo de transferencia', 'módulo de transferencia', 'mdt']},
    { key: 'SC', label: 'Sincronizador', patterns: ['sincronizador', 'sc'] },
    { key: 'BP', label: 'Bypass', patterns: ['bypass', 'by-pass', 'bp'] },
    { key: 'CC', label: 'Caja de Conexión', patterns: ['caja de conexion', 'caja de conexión', 'caja conexion', 'cc'] }
  ];

  const normalize = (s: string) =>
    s ? s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") : "";

  const processDescription = (desc: string): { abbrev: string; detail: string } => {
    const text = (desc || '').replace(/\r/g, '').trim();
    const dNorm = normalize(text);
    let abbrev = '';
  
    for (const mapping of abbrevMappings) {
      if (mapping && mapping.patterns) {
        const match = mapping.patterns.some(p => dNorm.includes(normalize(p)));
        if (match) {
          abbrev = mapping.key;
          break;
        }
      }
    }
    return { abbrev, detail: text };
  };

  // Envolviendo los manejadores en funciones estables que React no ejecuta solas
  const handleLoadSample = (e?: React.MouseEvent) => {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    const sampleData: OPData = {
      cliente: 'Consorcio Energético Herrera S.A.',
      cotizacion: 'COT-2026-8941',
      ordenCompra: 'OC-98412-IE',
      fechaEmision: new Date().toISOString().split('T')[0],
      opNumber: '26-084',
      fechaPromesa: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      requierePlanos: true,
      items: [
        {
          id: 'IE-ITA-150',
          cantidad: 1,
          descripcion: 'Interruptor de Transferencia AUTOMATICO en Barra de 150A, 3PH, 120/208V, N-1, Con:\n- 02 Breaker 150A, 3PH Hyundai\n- Enclavamiento frontal para Breakers\n- 02 Luces Indicadoras de estado de Breakers',
          abbrev: 'ITA',
          detail: 'Interruptor de Transferencia AUTOMATICO...'
        }
      ]
    };
    setOpData(sampleData);
  };

  const formatExcelDate = (excelDate: any): string => {
    if (!excelDate) return '';
    if (excelDate instanceof Date) return excelDate.toISOString().split('T')[0];
    if (typeof excelDate === 'number') {
      const date = new Date((excelDate - 25569) * 86400 * 1000);
      return date.toISOString().split('T')[0];
    }
    const cleanStr = String(excelDate).trim();
    if (cleanStr.match(/^\d{4}-\d{2}-\d{2}$/)) return cleanStr;
    return cleanStr;
  };

  const handleExcelUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        // Convertimos a matriz de celdas para buscar palabras clave
        const json: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        
        let cliente = '';
        let cotizacion = '';
        let ordenCompra = '';
        let fechaEmision = new Date().toISOString().split('T')[0];
        let opNumber = '';
        let fechaPromesa = '';
        let requierePlanos = false;
        let items: OPItem[] = [];
        // Buscar campos clave recorriendo las celdas
        for (let r = 0; r < json.length; r++) {
          for (let c = 0; c < json[r].length; c++) {
            const cellValue = String(json[r][c] || '').trim().toLowerCase();
            
            // Facturar A -> Cliente
            if (cellValue.includes('facturar a') || cellValue.includes('cliente:')) {
              cliente = String(json[r][c + 1] || json[r + 1]?.[c] || '').trim();
            }
            // Cotización
            if (cellValue.includes('cotizacion') || cellValue === 'cotizacion') {
              cotizacion = String(json[r][c + 1] || '').trim();
            }
            // Orden de Compra
            if (cellValue.includes('orden de compra') || cellValue.includes('orden compra') || cellValue === 'o/c' || cellValue === 'oc') {
              ordenCompra = String(json[r][c + 1] || '').trim();
            }
            // Fecha de OP -> Fecha de Emision
            if (cellValue.includes('fecha de op') || cellValue.includes('fecha op')) {
              const val = json[r][c + 1];
              fechaEmision = val ? formatExcelDate(val) : fechaEmision;
            }
            // No. de OP -> OP #
            if (cellValue.includes('no. de op') || cellValue.includes('op no') || cellValue.includes('op #')) {
              opNumber = String(json[r][c + 1] || '').trim();
            }
            // Fecha Entrega -> Fecha Promesa
            if (cellValue.includes('fecha entrega') || cellValue.includes('fecha de entrega') || cellValue.includes('fecha promesa')) {
              const val = json[r][c + 1];
              fechaPromesa = val ? formatExcelDate(val) : '';
            }
            // Checklist aprobación planos
            if (cellValue.includes('aprobacion de planos') || cellValue.includes('aprobación de planos') || cellValue.includes('planos')) {
              const noteText = String(json[r][c + 1] || json[r][c] || '').toLowerCase();
              if (noteText.includes('requiere') && !noteText.includes('no requiere')) {
                requierePlanos = true;
              }
            }
          }
        }
        // Si en alguna nota general de la hoja dice "requiere aprobacion de planos"
        const fullSheetText = JSON.stringify(json).toLowerCase();
        if (fullSheetText.includes('requiere aprobacion de planos') || fullSheetText.includes('requiere aprobación de planos')) {
          requierePlanos = true;
        }
        // Buscar la tabla de ítems
        // Típicamente tiene columnas: ID / Código, Cantidad / Cant, Descripción / Descripcion
   // --- REEMPLAZAR DESDE AQUÍ ---
       // Buscar la tabla de ítems con criterios ultra flexibles
       let itemHeaderRow = -1;
       let idColIdx = 0;
       let qtyColIdx = 1;
       let descColIdx = 2;

       for (let r = 0; r < json.length; r++) {
         let foundId = false;
         let foundDesc = false;
         let foundQty = false;

         for (let c = 0; c < (json[r]?.length || 0); c++) {
           const val = String(json[r][c] || '').trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
           
           if (val === 'id' || val === 'codigo' || val === 'item' || val === 'no' || val === 'no.') {
             idColIdx = c;
             foundId = true;
           }
           if (val.includes('desc') || val.includes('detall') || val.includes('equipo') || val.includes('concep')) {
             descColIdx = c;
             foundDesc = true;
           }
           if (val.includes('cant') || val === 'qty') {
             qtyColIdx = c;
             foundQty = true;
           }
         }
         // Si encontramos al menos la descripción o la cantidad, asumimos que es la fila de cabecera
         if (foundDesc || (foundId && foundQty)) {
           itemHeaderRow = r;
           break;
         }
       }

       // Si no se encontró una fila de cabecera clara, forzamos a que empiece a leer desde la fila 4 o 5 (típico de cotizaciones)
       const startRow = itemHeaderRow !== -1 ? itemHeaderRow + 1 : 4;

       // Extraer, acumular y purgar los ítems consecutivamente
       // Extraer, acumular y purgar los ítems consecutivamente
       for (let r = startRow; r < json.length; r++) {
        if (!json[r]) continue;
        
        const idVal = String(json[r][idColIdx] || '').trim();
        const qtyVal = parseFloat(json[r][qtyColIdx]);
        const descVal = String(json[r][descColIdx] ?? json[r][descColIdx + 1] ?? json[r][descColIdx - 1] ?? '').trim();

        // Ignorar filas completamente vacías o notas administrativas finales
        if (!idVal && !descVal) continue;
        const descMin = descVal.toLowerCase();
        if (descMin.includes('contacto:') || descMin.includes('aprobado por') || descMin.includes('nota:')) continue;

        if (descVal && descVal.length > 2) {
          const { abbrev, detail } = processDescription(descVal);
          
          // EXPRESIÓN REGULAR: Evalúa si el ID es un número real o formato secuencial (ej: 1, 2, 1.01, 2.00)
          const esNuevoItemSecuencial = /^[0-9]+(\.[0-9]+)?$/.test(idVal);

          // CONDICIÓN DE AGRUPACIÓN: Si NO tiene un ID numerico secuencial nuevo y ya hay un ítem previo, lo concatenamos
          if (!esNuevoItemSecuencial && items.length > 0) {
            const lastItem = items[items.length - 1];
            // Concatenamos respetando el salto de línea para mantener el bloque limpio
            lastItem.descripcion += '\n' + descVal;
            
            // Si el ítem principal original no tenía sigla y esta línea sí la tiene, la actualizamos
            if ((lastItem.abbrev === 'EQ' || !lastItem.abbrev) && abbrev) {
              lastItem.abbrev = abbrev;
            }
            
            const updated = processDescription(lastItem.descripcion);
            lastItem.detail = updated.detail;
          } else {
            // Si cumple con tener un ID secuencial nuevo (1, 2, 1.01), genera una fila/celda nueva
            items.push({
              id: idVal || `ITM-${items.length + 1}`,
              cantidad: isNaN(qtyVal) ? 1 : qtyVal,
              descripcion: descVal,
              abbrev: abbrev || 'EQ',
              detail: detail
            });
          }
        }
      }

       // Si al final el arreglo de ítems sigue totalmente vacío, usamos el texto crudo del Excel en lugar de "Gabinete Metálico"
       if (items.length === 0) {
         let textoRespaldo = '';
         for (let r = 4; r < Math.min(json.length, 15); r++) {
           const celda = String(json[r]?.[2] || json[r]?.[1] || '');
           if (celda.length > 10) textoRespaldo += (textoRespaldo ? '\n' : '') + celda;
         }
         if (textoRespaldo) {
           const { abbrev, detail } = processDescription(textoRespaldo);
           items.push({
             id: '1',
             cantidad: 1,
             descripcion: textoRespaldo,
             abbrev: abbrev || 'ITA',
             detail: detail
           });
         }
       }

       setOpData({
         cliente: cliente || 'Cliente Pendiente',
         cotizacion: cotizacion || 'N/A',
         ordenCompra: ordenCompra || 'N/A',
         fechaEmision: fechaEmision,
         opNumber: opNumber || 'OP-NUEVA',
         fechaPromesa: fechaPromesa || new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
         requierePlanos: requierePlanos,
         items: items
       });
     } catch (err) {
       console.error(err);
     }
   };
   reader.readAsArrayBuffer(file);
 };

  const handleFieldChange = (field: keyof OPData, value: any) => {
    setOpData(prev => ({ ...prev, [field]: value }));
  };

 
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0B0F19', display: 'flex', flexDirection: 'column', color: '#FFFFFF' }}>
      <header className="no-print" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', backgroundColor: '#131A26', borderBottom: '1px solid #1E293B' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button onClick={() => onBackToMenu()} style={{ padding: '8px 12px', display: 'flex', alignItems: 'center', gap: '6px', background: '#1E293B', border: 'none', color: '#FFF', borderRadius: '4px', cursor: 'pointer' }}>
            <ChevronLeft size={16} /> Menú Principal
          </button>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px', color: '#FFFFFF' }}>
            <FileSpreadsheet size={20} style={{ color: '#F5C400' }} />
            Módulo de Compras: Órdenes de Producción
          </h2>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button type="button" onClick={(e) => handleLoadSample(e)} style={{ padding: '8px 12px', background: '#1E293B', border: 'none', color: '#FFF', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '4px' }}><RefreshCw size={14} /> Cargar Muestra</button>
          {opData.cliente && (
            <button type="button" onClick={() => window.print()} style={{ padding: '8px 12px', background: '#F5C400', border: 'none', color: '#000', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 'bold' }}><Printer size={14} /> Imprimir OP</button>
          )}
        </div>
      </header>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'row', flexWrap: 'wrap' }}>
        {/* Editor */}
        <div className="no-print" style={{ flex: '1 1 450px', padding: '24px', backgroundColor: '#131A26', borderRight: '1px solid #1E293B' }}>
          <div 
            onDragEnter={(e) => { e.preventDefault(); setDragActive(true); }} 
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }} 
            onDragLeave={(e) => { e.preventDefault(); setDragActive(false); }} 
            onDrop={(e) => { e.preventDefault(); setDragActive(false); if (e.dataTransfer.files?.[0]) handleExcelUpload(e.dataTransfer.files[0]); }} 
            onClick={() => fileInputRef.current?.click()} 
            style={{ padding: '40px 20px', textAlign: 'center', borderRadius: '6px', marginBottom: '24px', border: dragActive ? '2px dashed #F5C400' : '2px dashed #1E293B', cursor: 'pointer' }}
          >
            <input type="file" ref={fileInputRef} onChange={(e) => e.target.files?.[0] && handleExcelUpload(e.target.files[0])} style={{ display: 'none' }} accept=".xlsx, .xls" />
            <Upload size={36} style={{ color: '#F5C400', marginBottom: '12px' }} />
            <p style={{ fontSize: '0.85rem', color: '#94A3B8' }}>Arrastra tu cotización Excel aquí o haz clic para buscar</p>
          </div>

          {opData.cliente ? (
            <div>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', color: '#94A3B8' }}>Cliente</label>
                <input type="text" style={{ width: '100%', padding: '8px', background: '#0F172A', border: '1px solid #1E293B', borderRadius: '4px', color: '#FFF' }} value={opData.cliente} onChange={(e) => handleFieldChange('cliente', e.target.value)} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#94A3B8' }}>Nº OP</label>
                  <input type="text" style={{ width: '100%', padding: '8px', background: '#0F172A', border: '1px solid #1E293B', borderRadius: '4px', color: '#F5C400', fontWeight: 'bold' }} value={opData.opNumber} onChange={(e) => handleFieldChange('opNumber', e.target.value)} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#94A3B8' }}>Planos</label>
                  <input type="checkbox" checked={opData.requierePlanos} onChange={(e) => handleFieldChange('requierePlanos', e.target.checked)} /> Requiere Aprobación
                </div>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px', color: '#64748B' }}>
              <FileText size={40} style={{ marginBottom: '12px', opacity: 0.5 }} />
              <p>Ningún archivo cargado. Presiona "Cargar Muestra" arriba a la derecha para probar.</p>
            </div>
          )}
        </div>

        {/* Vista Previa de Impresión */}
        <div style={{
          flex: '1 1 500px',
          padding: '24px',
          maxHeight: '100%',
          overflowY: 'auto',
          backgroundColor: '#0F172A',
          display: 'flex',
          justifyContent: 'center',
        }}>
          {opData.cliente ? (
            <div 
              className="op-card print-container animate-fade-in"
              style={{
                width: '216mm', /* Ancho de hoja Letter/Carta */
    maxWidth: '100%', 
    minHeight: '279mm', /* Altura mínima inicial de una página */
    height: 'auto', /* SOLUCIÓN: Permite que la hoja crezca si hay muchos breakers e información */
    backgroundColor: '#FFFFFF',
    color: '#000000',
    padding: '20mm',
    boxSizing: 'border-box',
    boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
              }}
            >
              {/* Contenido Superior de la OP */}
              <div>
                {/* Cabecera de la Orden de Producción */}
                <div className="op-header" style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  borderBottom: '3px solid #000000',
                  paddingBottom: '20px',
                  marginBottom: '28px'
                }}>
                 <img
  src="/logo-ie.png"
  alt="IE Industrial Electric"
  style={{ height: 70 }}
/>
                  
                  {/* Título de Documento y Nº OP Grande */}
                  <div style={{ textAlign: 'right' }}>
                    <h1 style={{
                      fontFamily: "'Outfit', sans-serif",
                      fontSize: '1.4rem',
                      fontWeight: '900',
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                      color: '#000000',
                      marginBottom: '4px'
                    }}>
                      Orden de Producción
                    </h1>
                    
                    {/* OP # en grande 48px */}
                    <div className="op-number-print" style={{
                      fontSize: '72px',
                      fontWeight: '900',
                      color: '#000000',
                      lineHeight: '1',
                      marginTop: '4px'
                    }}>
                      OP # {opData.opNumber || '---'}
                    </div>
                  </div>
                </div>
                {/* Grid de Metadatos del Cliente y Fechas */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1.5fr 1fr',
                  gap: '24px',
                  marginBottom: '32px'
                }}>
                  {/* Datos del Cliente y Referencias */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                  }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', color: '#64748B', display: 'block' }}>
                        Cliente:
                      </span>
                      <strong style={{ fontSize: '1.05rem', color: '#000000' }}>{opData.cliente || '---'}</strong>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '6px' }}>
                      <div>
                        <span style={{ fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', color: '#64748B', display: 'block' }}>
                          Cotización:
                        </span>
                        <span style={{ fontSize: '0.9rem', fontWeight: '700', color: '#000000' }}>{opData.cotizacion || '---'}</span>
                      </div>
                      <div>
                        <span style={{ fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', color: '#64748B', display: 'block' }}>
                          Orden de Compra:
                        </span>
                        <span style={{ fontSize: '0.9rem', fontWeight: '700', color: '#000000' }}>{opData.ordenCompra || '---'}</span>
                      </div>
                    </div>
                  </div>
                  {/* Fechas e Indicador de Planos */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    borderLeft: '2px solid #E2E8F0',
                    paddingLeft: '20px'
                  }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <span style={{ fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', color: '#64748B', display: 'block' }}>
                          Fecha Emisión:
                        </span>
                        <span style={{ fontSize: '0.9rem', fontWeight: '600', color: '#000000' }}>{opData.fechaEmision || '---'}</span>
                      </div>
                      <div>
                        <span style={{ fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', color: '#64748B', display: 'block' }}>
                          Fecha Promesa:
                        </span>
                        <span style={{ fontSize: '0.9rem', fontWeight: '700', color: '#000000' }}>{opData.fechaPromesa || '---'}</span>
                      </div>
                    </div>
                    {/* Checklist Nota: Aprobacion Planos SI / NO */}
                    <div style={{ marginTop: '8px' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', color: '#64748B', display: 'block', marginBottom: '4px' }}>
                        ¿Requiere Aprobación de Planos?
                      </span>
                      <div style={{ display: 'flex', gap: '16px', marginTop: '2px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: '700', color: '#000000' }}>
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '18px',
                            height: '18px',
                            border: '2px solid #000000',
                            borderRadius: '3px',
                            fontWeight: 'bold',
                            backgroundColor: opData.requierePlanos ? '#ffffff' : 'transparent',
                            color: '#000000',
                            fontSize: '11px'
                          }}>
                            {opData.requierePlanos ? 'X' : ''}
                          </span>
                          SÍ
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: '700', color: '#000000' }}>
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '18px',
                            height: '18px',
                            border: '2px solid #000000',
                            borderRadius: '3px',
                            fontWeight: 'bold',
                            backgroundColor: !opData.requierePlanos ?'#000000' : 'transparent',
                            color: '#ffffff',
                            fontSize: '11px'
                          }}>
                            {!opData.requierePlanos ? 'X' : ''}
                          </span>
                          NO
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Tabla de Especificaciones Técnicas */}
                <table style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  marginTop: '10px',

                  marginBottom: '40px'
                }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #000000', borderTop: '2px solid #000000' }}>
                    <th style={{ padding: '10px 8px', textAlign: 'left', fontSize: '0.8rem', fontWeight: '800', width: '1%', color: '#000' }}>ID:</th>
                      <th style={{ padding: '10px 8px', textAlign: 'left', fontSize: '0.8rem', fontWeight: '800', width: '12%', color: '#000' }}>DESCRIPCIÓN: </th>
                      <th style={{ padding: '10px 8px', textAlign: 'center', fontSize: '0.8rem', fontWeight: '800', width: '1%', color: '#000' }}>CANT.:</th>
                    </tr>
                  </thead>
                  <tbody>
  {opData.items.map((item, index) => (
    <tr key={index} style={{ borderBottom: '1px solid #E2E8F0' }}>

      {/* ID */}
      <td style={{ padding: '16px 8px', verticalAlign: 'top', fontSize: '0.9rem', fontWeight: '600', color: '#000' }}>
        {item.id}
      </td>

      {/* Descripción */}
      <td style={{ padding: '12px 8px', verticalAlign: 'top' }}>
  
  {/* 1. LA SIGLA FLOTANTE */}
  {item.abbrev && (
    <div
      className="op-siglas"
      style={{
        float: 'left',            // SOLUClÓN: Hace que la sigla flote a la izquierda
        marginRight: '5px',      // Separa la sigla del texto de la derecha
        marginBottom: '6px',      // Evita que el texto de abajo se pegue al bloque de la sigla
        fontSize: '48px',
        fontWeight: '900',
        color: '#000',
        lineHeight: '0.9',
        fontFamily: "'Outfit', sans-serif",
        letterSpacing: '-2px',
        minWidth: '130px',
        textTransform: 'uppercase'
      }}
    >
      {item.abbrev}
    </div>
  )}

  {/* 2. EL TEXTO DE LA DESCRIPCIÓN: Se renderiza como un bloque que envuelve a la sigla */}
  <span style={{ fontSize: '0.85rem', whiteSpace: 'pre-line', display: 'block', color: '#000000' }}>
    {(() => {
      // Busca la palabra "con:" sin importar mayúsculas o minúsculas
      const matchCon = item.descripcion.match(/([\s\S]*?)\b(con:)([\s\S]*)/i);
      
      if (matchCon) {
        const antesDeCon = matchCon[1];   // Ejemplo: (PBCN3) Panelboard en barra de 300A...
        const conPalabra = matchCon[2];   // Con:
        const despuesDeCon = matchCon[3]; // Todo lo que sigue (01 breaker, etc.)
        
        return (
          <>
            <strong>{antesDeCon}{conPalabra}</strong>
            {despuesDeCon}
          </>
        );
      }
      
      // Si la descripción no contiene la palabra "Con:", se muestra normal
      return item.descripcion;
    })()}
  </span>

  {/* 3. LIMPIADOR OBLIGATORIO: Asegura que el flotado no dañe el alto de la fila */}
  <div style={{ clear: 'both' }}></div>
</td>
      {/* Cantidad */}
      <td
        style={{
          padding: '16px 8px',
          verticalAlign: 'top',
          textAlign: 'center',
          fontSize: '1rem',
          fontWeight: '800',
          color: '#000',
          width: '90px'
        }}
      >
        {item.cantidad}
      </td>

    </tr>
  ))}
</tbody>
                </table>
              </div>
              {/* Nota al pie y área de firmas oficial (Reemplaza los textos viejos eliminados) */}
              <div className="op-footer-note" style={{
                marginTop: 'auto',
                borderTop: '2px solid #000000',
                paddingTop: '20px'
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', marginTop: '20px' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ width: '80%', borderBottom: '1px solid #94A3B8', margin: '0 auto 8px auto', height: '40px' }}></div>
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>
                      Preparado por:
                    </span>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ width: '80%', borderBottom: '1px solid #94A3B8', margin: '0 auto 8px auto', height: '40px' }}></div>
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>
                      Recibido por:
                    </span>
                  </div>
                </div>
                <div style={{
                  textAlign: 'center',
                  fontSize: '0.7rem',
                  color: '#94A3B8',
                  marginTop: '30px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}>
                  Documento de Control Interno - IE Industrial Electric S.R.L
                </div>
              </div>
            </div>
          ) : (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-text-secondary)',
              height: '300px'
            }}>
              <Printer size={64} style={{ opacity: 0.2, marginBottom: '16px' }} />
              <p>Cargue o configure datos en el editor para previsualizar la orden de producción impresa.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};