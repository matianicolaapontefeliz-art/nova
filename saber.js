/* ============ Lo que XIOM.IA sabe sin internet y sin inteligencia artificial ============
   Si Cloudflare falla o se acaba la IA del día, Grow contesta con esto, dentro del mismo aparato:
     guia(t)     cómo se usa cada parte de Grow, impuestos y consejos para el negocio (la lista GUIA)
     datos(t)    preguntas con los números reales de la app: fechas, productos, clientes, gastos, comparaciones…
     leer(t)     órdenes de venta e inventario escritas normal («vendí 2 gorras a Ana por transferencia»)
     parecidas(t) las preguntas más cercanas, para proponerlas cuando no se sabe la respuesta
   Usa S, money, totales, botNorm… de index.html. Nunca inventa: si no sabe, lo dice.
   Para enseñarle algo nuevo: agregar una línea a GUIA → ['pregunta | otra forma de preguntarla', 'respuesta', 'sección que abre'] */
const GrowSabe = (() => {
'use strict';
const GUIA = [
/* ---------- Vender y caja ---------- */
['como hago una venta | como registro una venta | como vendo | como cobro una venta | como anoto una venta | como uso vender', 'Para registrar una venta:\n1. Entra a Vender.\n2. Toca los productos; cada toque suma uno.\n3. Toca Cobrar, elige cómo te pagan y, si quieres, pon el cliente.\n4. Toca Confirmar venta.\nTambién puedes decírmelo a mí: «2 camisetas a Ana, ya pagó».', 'Vender'],
['como vendo algo que no esta en el inventario | como cobro un monto sin producto | como agrego otro monto | venta libre sin producto', 'En Vender, abre «Otro monto, descuento o fecha», escribe el monto y una descripción, y toca Cobrar.', 'Vender'],
['como hago un descuento | como pongo una rebaja en la venta | como descuento en una venta', 'En Vender, abre «Otro monto, descuento o fecha» y escribe el descuento en dinero. Si es un porcentaje, pregúntame primero: «el 10% de 800».', 'Vender'],
['como registro una venta de ayer | como pongo una venta con otra fecha | como anoto una venta vieja | cambiar la fecha de una venta', 'En Vender, abre «Otro monto, descuento o fecha» y elige la fecha antes de cobrar.', 'Vender'],
['como edito una venta | como corrijo una venta | me equivoque en una venta | como cambio una venta | como modifico una venta', 'Entra a Balance › Ingresos y toca la venta. Cambia lo que haga falta, toca Cobrar y guarda los cambios. El inventario se ajusta solo.', 'Balance'],
['como borro una venta | como elimino una venta | como anulo una venta | cancelar una venta | como hago una devolucion | un cliente devolvio un producto', 'Entra a Balance › Ingresos, busca la venta y toca el zafacón. Los productos vuelven solos al inventario, y por unos segundos puedes tocar Deshacer. Si devolvieron solo una parte, toca la venta y baja la cantidad.', 'Balance'],
['como abro la caja | abrir caja | para que sirve abrir la caja | que es la base de la caja', 'En Vender toca Abrir caja y pon el efectivo con que empiezas (la base). Desde ahí Grow suma las ventas en efectivo y resta los gastos en efectivo, para que al cierre sepas cuánto debe haber.', 'Vender'],
['como cierro la caja | cerrar caja | como hago el cuadre | como cuadro la caja | cierre del dia', 'En Vender toca Cerrar caja, cuenta el efectivo y escribe cuánto hay. Grow te dice si cuadra, sobra o falta. Los cierres quedan en Balance › Cierres de caja.', 'Vender'],
['por que no me cuadra la caja | la caja no cuadra | me falta dinero en la caja | me sobra dinero en la caja | faltante en caja | descuadre de caja', 'Revisa esto, en orden:\n1. Un gasto pagado con efectivo de la caja que no se anotó.\n2. Una venta por transferencia o tarjeta guardada como Efectivo.\n3. Una venta que no se registró.\n4. Una devuelta mal dada.\n5. La base con que abriste.\nEn Balance puedes tocar cada movimiento y corregirlo.', 'Balance'],
['como cobro con tarjeta | como registro una transferencia | como cambio el metodo de pago | me pagaron por transferencia', 'Al cobrar, elige Efectivo, Transferencia, Tarjeta u Otro. Solo el efectivo cuenta para el cuadre de la caja. Grow anota el pago, pero no pasa la tarjeta: eso lo hace tu verifone.', 'Vender'],
['como envio la factura | como mando el recibo por whatsapp | como reenvio una factura | como le doy factura al cliente | como imprimo una factura', 'Al terminar la venta puedes mandar la factura por WhatsApp si el cliente tiene teléfono. Para reenviarla, entra a Balance › Ingresos y toca el botón de mensaje de esa venta.', 'Balance'],
['como hago un pedido por encargo | como anoto un encargo | venta para otro dia | pedido para manana', 'Agrega los productos en Vender, toca Cobrar y marca «Pedido por encargo». Ahí pones para cuándo lo quiere.', 'Vender'],
['como ordeno los productos en vender | cambiar el orden de los productos', 'En Vender toca Ordenar, mueve los productos y toca Listo.', 'Vender'],
/* ---------- Fiado ---------- */
['como anoto un fiado | como fio | como vendo a credito | como registro una venta fiada | venta por cobrar', 'Agrega los productos en Vender, toca Cobrar, elige «Fiado (por cobrar)» y pon el nombre del cliente. Queda en Por cobrar hasta que pague. O dímelo: «fiado a Pedro 2 gorras».', 'Por cobrar'],
['como cobro un fiado | como confirmo un pago | ya me pagaron un fiado | como marco una deuda como pagada | un cliente me pago lo que debia', 'Entra a Por cobrar, busca al cliente y toca Confirmar pago. Elige cómo pagó y listo: pasa a tus ventas cobradas.', 'Por cobrar'],
['como le recuerdo a un cliente que me debe | como cobro por whatsapp | mandar recordatorio de pago', 'En Por cobrar toca Recordar por WhatsApp en ese cliente. Se abre el mensaje listo con lo que debe; tú lo envías.', 'Por cobrar'],
['como registro un abono | un cliente me pago una parte | pago parcial | abonar a una deuda', 'Grow confirma cada venta fiada completa; todavía no guarda abonos parciales. Si el cliente debe varias, confirma solo las que pagó. Si pagó parte de una, puedes separar la venta en dos: una pagada y otra fiada.', 'Por cobrar'],
/* ---------- Gastos ---------- */
['como registro un gasto | como anoto un gasto | como agrego un gasto | donde pongo los gastos', 'Toca Nuevo gasto (en Inicio, Vender o Balance), escribe el monto, elige en qué fue y cómo pagaste, y toca Registrar gasto. O dímelo: «gasté 450 en gas».', 'Balance'],
['como edito un gasto | como borro un gasto | me equivoque en un gasto | como corrijo un gasto | eliminar un gasto', 'Entra a Balance › Egresos y toca el gasto para cambiarlo. Para borrarlo, toca el zafacón; por unos segundos puedes tocar Deshacer.', 'Balance'],
['como anoto algo que debo | como registro una compra a credito | cuenta por pagar | le debo a un proveedor como lo anoto', 'En Nuevo gasto elige «Lo debo (por pagar)» y pon el proveedor. Cuando le pagues, entra a Proveedores y toca Pagar.', 'Proveedores'],
/* ---------- Inventario ---------- */
['como creo un producto | como agrego un producto | como anado un articulo | como pongo un producto nuevo', 'Entra a Inventario y toca Crear producto. Pon el nombre y el precio de venta; si pones también el costo, puedo decirte cuánto ganas. Activa Controlar stock si quieres llevar la cantidad.', 'Inventario'],
['como cambio el precio de un producto | como edito un producto | como subo el precio | modificar un producto', 'Entra a Inventario, toca el producto, cambia el precio y toca Guardar cambios. Las ventas anteriores conservan su precio.', 'Inventario'],
['como borro un producto | como elimino un producto | quitar un producto', 'Entra a Inventario y toca el zafacón del producto. Tus ventas anteriores no se borran.', 'Inventario'],
['como agrego inventario | como sumo unidades | llego mercancia como la agrego | como aumento el stock | como actualizo las cantidades', 'En Inventario usa los botones + y − de cada producto, o toca Contar inventario para poner todas las cantidades juntas. También puedes decirme: «llegaron 20 gorras».', 'Inventario'],
['como cuento el inventario | como hago un conteo | contar inventario | como hago inventario fisico', 'En Inventario toca Contar inventario, escribe cuánto hay de cada producto y toca Guardar cantidades.', 'Inventario'],
['por que un producto no tiene cantidad | que es controlar stock | como activo el stock | producto sin cantidad', '«Controlar stock» es llevar cuántas unidades quedan. Toca el producto en Inventario, activa Controlar stock y escribe las unidades disponibles. Si está apagado, puedes vender sin límite.', 'Inventario'],
['por que dice agotado | no me deja vender un producto | un producto sale agotado', 'Sale agotado porque su cantidad llegó a cero. En Inventario súmale unidades con +, o apaga Controlar stock si no quieres llevar la cantidad de ese producto.', 'Inventario'],
['como pongo una foto a un producto | cambiar la imagen de un producto | agregar foto', 'Entra a Inventario, toca el producto y sube la Foto. Si no tienes, elige un dibujo en Diseño.', 'Inventario'],
['que son las categorias | como creo una categoria | como organizo los productos por categoria', 'Las categorías agrupan tus productos en Vender. Escríbela en el campo Categoría al crear o editar un producto; si es nueva, se crea sola.', 'Inventario'],
/* ---------- Personalizar y casillas propias ---------- */
['como personalizo grow | como cambio el menu | como quito una casilla | como oculto una seccion | como ordeno las casillas | cambiar el color de una casilla | cambiar el nombre de una seccion', 'Toca Más y luego Editar casillas (en la computadora, está al final del menú). Ahí arrastras para ordenar, tocas el nombre para cambiar nombre, icono o color, y el ojo para quitar. Los botones y las tarjetas de Inicio se cambian en Inicio, con Personalizar. Al final toca Guardar. Quitar solo oculta: tus datos se quedan. Solo el dueño puede hacerlo.', 'Inicio'],
['como creo una casilla | como hago mi propia casilla | crear una seccion nueva | quiero anotar otra cosa | casilla de propinas | casilla de prestamos', 'Toca Más, luego Editar casillas y baja hasta Crear mi propia casilla. Ponle nombre, di qué datos quieres anotar (texto, número, dinero, fecha, lista, sí o no) y si el dinero suma como venta, como gasto o no afecta. Toca Listo y después Guardar.', 'Inicio'],
['como vuelvo al diseno original | como restauro el menu | se me perdio una casilla | no veo una seccion | como recupero una casilla | donde estan las otras pantallas', 'Toca Más y luego Editar casillas: lo que esté oculto sale abajo, en Puedes agregar. Si prefieres el menú como al principio, toca Restaurar casillas y Guardar. En Configuraciones › Más pantallas también abres lo que no está en tu menú. Nada de eso borra tus datos.', 'Inicio'],
/* ---------- Servicios ---------- */
['como creo un servicio | como agrego un servicio | como pongo mis servicios | donde estan los servicios | para que sirve la casilla servicios', 'Entra a Servicios y toca Crear servicio (si ves pestañas, está en Catálogo): pon el nombre, el precio, lo que dura y la comisión de quien lo hace. Si no ves Servicios en el menú, entra a Personalizar (arriba en Inicio) y agrégala.', 'Servicios'],
['como creo un paquete | como hago un combo de servicios | juntar varios servicios en uno | paquete de spa', 'En Paquetes toca Crear paquete: ponle nombre, marca los servicios que trae y escribe el precio. Grow suma cuánto duran. Después lo eliges en una cita como cualquier servicio. Si no ves Paquetes, agrégala en Personalizar.', 'Paquetes'],
['para que sirven las cabinas | como agrego una cabina | cabinas o camillas del spa', 'En Cabinas anotas tus cuartos o camillas. Al crear una cita eliges cuál se usa, y Grow no deja ocupar la misma dos veces a la misma hora. Si no ves Cabinas, agrégala en Personalizar.', 'Cabinas'],
['como anoto una cita | como creo una cita | como agendo a un cliente | como uso la agenda | como anoto un turno | reservar una cita', 'Toca Nueva cita: escribe el cliente, elige el servicio, con quién y una hora libre. El precio y la duración se llenan solos, y la misma persona no puede tener dos citas a la vez. Si llegó sin cita, elige Turno sin hora.', 'Citas'],
['como veo el calendario | como veo las citas de la semana | ver las citas por dia | ver las citas de un empleado', 'En Citas ves el mes completo. Toca un día y se abre la lista de las personas citadas, con su hora, su servicio y quién las atiende; ahí mismo anotas otra. Con las flechas cambias de mes, y al tocar un nombre arriba ves solo lo suyo.', 'Citas'],
['como uso las reservas en linea | como reservan mis clientes por internet | donde esta el link de reservas | codigo qr para citas | que mis clientes hagan su cita solos', 'Entra a Citas y toca Reservas en línea. Enciéndelas y usa Enviar link o Ver QR: tu cliente elige el servicio, el día y la hora, y la cita aparece sola en tu calendario.', 'Reservas en línea'],
['que es el marketplace | como uso el marketplace | como aparezco en el marketplace | que los clientes me encuentren | como recibo pedidos de clientes | vender por internet | como pongo mi negocio en linea', 'Abre Marketplace en el menú y toca Poner mi negocio: sube tu logo, elige tu provincia y si ofreces pedidos, encargos o citas. Cuando lo aprueben, los clientes te encuentran y lo que pidan te llega ahí para aceptarlo.', 'Marketplace'],
['quien ve mis datos en el marketplace | el marketplace muestra mis ventas | otro negocio puede ver mis clientes', 'Los clientes solo ven tu nombre, tu zona, tu catálogo y tus horas libres. Tus costos, existencias, ventas y clientes no se muestran, y ningún negocio ve lo de otro.', 'Marketplace'],
['como pongo mi logo en el marketplace | subir el logo de mi negocio | cambiar mi logo | mi logo no sale | por que no se ve mi logo', 'Abre Marketplace, toca Mi negocio y luego Subir logo. Muévelo y cambia su tamaño hasta que se vea completo, y guarda. Sale en tu tarjeta, tu perfil, el carrito, los pedidos y las citas.', 'Logo'],
['cuantas fotos puedo poner a un producto | como cambio la foto principal | poner mas fotos a un servicio | por que mi producto no sale en el marketplace | mi producto no aparece en el marketplace', 'Cada producto o servicio lleva hasta 5 fotos. Ábrelo, agrega las que quieras y toca Hacer principal en la que va primero. Los nuevos necesitan al menos una foto para salir en el Marketplace.', 'Fotos'],
['como veo las proximas citas | donde veo las proximas citas | donde esta la lista de citas', 'Abajo toca Próximas: ahí están tus citas por día, con la hora y el nombre de cada cliente. Toca una para abrirla.', 'Próximas citas'],
['donde esta vender | no veo inicio | no veo vender | donde esta el inicio | se me perdio vender', 'Toca Más, abajo a la derecha: ahí están Inicio, Vender y todas las demás pantallas. Si trabajas con citas, la barra de abajo lleva Calendario, Próximas, Estadísticas y Clientes.', ''],
['como muevo una cita | como cambio la hora de una cita | como cancelo una cita | el cliente no vino | como confirmo una cita | no asistio', 'En Citas toca la cita: ahí tienes Confirmar, Mover, Cancelar cita y No asistió. Si te equivocas, toca Deshacer.', 'Citas'],
['como le recuerdo la cita a un cliente | mandar recordatorio de cita | avisar la cita por whatsapp', 'Toca la cita y luego Recordar por WhatsApp. Se abre WhatsApp con el mensaje escrito; solo tocas Enviar. El cliente necesita tener su teléfono anotado.', 'Citas'],
['como pongo mi horario | horario de trabajo | como pongo un dia libre | como cierro un dia feriado | vacaciones de un empleado', 'En Citas toca Horario (también está en Configuraciones). Pon los días y las horas en que abres, tus descansos fijos como el almuerzo, los feriados, y abajo el horario o los días libres de cada quien. Al crear una cita solo salen las horas libres.', 'Citas'],
['como anoto lo que le gusta a un cliente | guardar el corte preferido | anotar el tinte de una clienta | preferencias del cliente', 'En Clientes toca el nombre, luego Editar, y escribe en Lo que prefiere: su corte, su tinte o lo que quieras recordar. Te lo enseña cada vez que le haces una cita.', 'Clientes'],
['como registro un servicio que ya hice | como cobro un servicio | como cobro una cita | como completo una cita | vender un servicio', 'Si era una cita, tócala, toca Completada y elige cómo pagó: la venta se anota sola, una sola vez. Si llegó sin cita, cóbralo en Vender como cualquier producto.', 'Citas'],
['como funcionan las comisiones | como pongo la comision de un empleado | como pago una comision | comision por servicio | cuanto gana cada barbero', 'Pon el porcentaje en la ficha de cada persona: gana eso de cada servicio que haga. Si un servicio paga distinto, ponle su propia comisión al servicio. Al cobrar, Grow suma lo que ganó. En Comisiones toca Pagar cuando le pagues: ahí se anota el gasto.', 'Comisiones'],
['como desactivo un servicio | como apago un servicio | como borro un servicio | dejar de ofrecer un servicio', 'En Servicios toca el servicio y desmarca Se ofrece ahora; deja de salir en Vender y en las citas, y lo puedes volver a encender. Para quitarlo del todo, toca Eliminar. Sus ventas se quedan.', 'Servicios'],
/* ---------- Catálogo ---------- */
['como uso el catalogo virtual | que es el catalogo | como comparto mis productos con los clientes | codigo qr de mis productos | catalogo con qr | como enciendo el catalogo | enlace para que vean mis productos', 'En Inventario toca Catálogo virtual y luego Encender catálogo. Te da un enlace y un código QR: tus clientes ven foto, precio y si hay disponible. No ven tus costos ni tus ventas. Necesita internet y la sincronización encendida.', 'Inventario'],
['como quito un producto del catalogo | como oculto productos del catalogo | como apago el catalogo', 'En Inventario › Catálogo virtual abre «Elegir qué productos se ven» y desmarca los que no quieras. Ahí mismo puedes tocar Apagar catálogo.', 'Inventario'],
/* ---------- Clientes, proveedores, trabajadores ---------- */
['como creo un cliente | como agrego un cliente | como guardo el telefono de un cliente | registrar cliente', 'Entra a Clientes y toca Crear cliente. Pon el nombre y su WhatsApp para poder mandarle facturas. También se crea solo cuando escribes un nombre nuevo al cobrar.', 'Clientes'],
['como agrego un proveedor | como creo un proveedor | como le pago a un proveedor', 'Entra a Proveedores y toca Crear proveedor. Si le debes, aparece el botón Pagar.', 'Proveedores'],
['como agrego un trabajador | como registro un empleado | como pago la nomina | como pago un sueldo | pagar a un empleado', 'Entra a Trabajadores, toca Agregar trabajador y pon su sueldo y cada cuánto cobra. Para pagarle, toca Pagar: el sueldo queda anotado como gasto.', 'Trabajadores'],
['como le doy acceso a un empleado | como creo un usuario para mi empleado | que otra persona use la app | crear usuario y contrasena', 'Entra a Configuraciones › Cuenta y seguridad y toca Agregar empleado. Esa persona entra con su propio correo y contraseña. Trabajadores es otra cosa: ahí llevas los sueldos.', 'Configuraciones'],
['quien hizo una venta | que es el historial | como veo quien borro algo | ver lo que hicieron mis empleados', 'En Historial ves quién vendió, cobró, borró o cambió algo, y a qué hora. Solo lo ve el dueño.', 'Historial'],
/* ---------- Reportes ---------- */
['como veo mis ganancias | donde veo cuanto gane | como veo las estadisticas | donde estan las graficas', 'En Balance ves lo que entró y lo que salió; en Estadísticas, las gráficas y cuánto subiste o bajaste contra el período anterior. Arriba eliges día, semana, mes, año o un rango. También me puedes preguntar: «¿cuánto gané este mes?».', 'Estadísticas'],
['como cambio las graficas | cambiar el tipo de grafica | como pongo otra grafica | como quito una grafica | grafica de dona', 'En Estadísticas, cada gráfica tiene arriba a la derecha una lista para cambiar su tipo: columnas, líneas, barras, dona… Con Elegir gráficas decides cuáles se ven.', 'Estadísticas'],
['como descargo un reporte | como saco un pdf | como exporto a excel | reporte para el contador | imprimir reporte', 'En Balance o Estadísticas toca Ver reporte. El reporte completo en PDF o Excel está en Configuraciones › Respaldo y datos. El de ITBIS está en Impuestos.', 'Balance'],
['que significa balance | que es el balance | diferencia entre ingresos y egresos', 'Balance es lo que entró (ingresos) menos lo que salió (egresos). Lo fiado no cuenta como ingreso hasta que te paguen, y lo que debes no cuenta como egreso hasta que lo pagues.', 'Balance'],
/* ---------- Impuestos ---------- */
['que es el itbis | que significa itbis | que es el impuesto itbis | cuanto es el itbis', 'El ITBIS es el impuesto que se cobra al vender en República Dominicana: 18% en general y 16% en algunos alimentos, como café, azúcar, aceite, mantequilla y yogurt. Hay productos exentos, como medicinas, libros, huevos, leche y carnes frescas. Lo cobras a tu cliente y luego se lo entregas a la DGII, menos el que pagaste en compras con crédito fiscal.', 'Impuestos'],
['como escaneo una factura | como registro una factura de compra | como anoto el itbis de una compra | escanear factura', 'En Impuestos toca Escanear factura y tómale una foto completa y con buena luz. Compara los datos con el papel y guarda. Si no hay internet o se acabó la IA del día, puedes escribirla a mano ahí mismo.', 'Impuestos'],
['que facturas rebajan el itbis | que es credito fiscal | por que una factura no rebaja | como pago menos impuestos | como pago menos itbis | diferencia entre consumo y credito fiscal | b01 y b02', 'Solo rebajan las facturas de crédito fiscal, con NCF que empieza en B01 o E31, que estén a nombre de tu RNC y sean para el negocio. Las de consumo (B02 o E32) no rebajan. Al comprar, pide la factura con crédito fiscal y da tu RNC.', 'Impuestos'],
['cuando se paga el itbis | fecha limite de los impuestos | hasta que dia declaro | cuando declaro el itbis | que es el it1', 'El ITBIS de un mes se declara y se paga a más tardar el día 20 del mes siguiente, con el formulario IT-1. Los reportes 606 (compras) y 607 (ventas) van hasta el día 15. Confirma las fechas con tu contador o la DGII.', 'Impuestos'],
['como vendo con comprobante | como pongo el ncf en una venta | como hago una factura con comprobante fiscal | venta con itbis', 'Al cobrar, marca «Con comprobante fiscal», escribe el NCF y elige si tus precios ya incluyen el ITBIS o se suma. Para crédito fiscal hace falta el RNC del cliente. Grow lo anota, pero no emite comprobantes electrónicos.', 'Vender'],
['que es un ncf | que es el rnc | que es un comprobante fiscal | que es la dgii | que es el 606 | que es el 607', 'RNC: el número de tu negocio en la DGII, que es la oficina de impuestos.\nNCF: el número de cada comprobante fiscal, como B01… o E31….\n606: el reporte de tus compras. 607: el de tus ventas.\nEn Impuestos › Mis datos fiscales guardas tu RNC.', 'Impuestos'],
['que es el rst | que es el regimen simplificado | como declaro en el regimen simplificado', 'El RST es el Régimen Simplificado de Tributación, para negocios pequeños que cumplen los requisitos de la DGII. Ahí el ITBIS no se calcula restando las compras. Si estás en él, márcalo en Impuestos › Mis datos fiscales. Pregúntale a tu contador si te conviene.', 'Impuestos'],
['que es saldo a favor | me sobra itbis | la dgii me devuelve dinero', 'Tienes saldo a favor cuando el ITBIS de tus compras es mayor que el de tus ventas. Normalmente no te lo entregan en efectivo: se rebaja de los meses siguientes. Grow lo pasa solo al próximo mes.', 'Impuestos'],
['que es la factura electronica | grow hace factura electronica | comprobante electronico e cf', 'La factura electrónica (e-CF) es el comprobante digital que valida la DGII; su número empieza con E. Grow puede anotar las que recibes o haces, pero no las emite. Para emitirlas necesitas un sistema autorizado; pregunta en la DGII cuándo te toca.', 'Impuestos'],
/* ---------- La cuenta, el aparato y los problemas ---------- */
['como cambio el nombre del negocio | como pongo mi logo | cambiar el logo | cambiar datos del negocio', 'Entra a Configuraciones › Tu negocio. Ahí cambias el nombre y el logo, y tocas Guardar cambios.', 'Configuraciones'],
['como cambio la moneda | poner dolares | quitar los decimales | mostrar centavos', 'En Configuraciones › Tu negocio cambias la Moneda y si quieres ver decimales. Solo cambia cómo se muestra: no convierte los montos.', 'Configuraciones'],
['como cambio el tipo de negocio | cambiar de colmado a tienda | poner grow para barberia | casillas de mi negocio | tengo un salon', 'En Configuraciones › Tu negocio toca Cambiar en Tipo de negocio y elige el tuyo: barbería, salón, uñas, spa, tienda u otro. Si marcas Poner estas casillas en mi menú, Grow pone las de tu oficio. Lo demás queda oculto y tus datos se quedan.', 'Configuraciones'],
['como pongo un pin | como pongo clave a la app | como protejo la app | bloquear la app', 'Entra a Configuraciones › Cuenta y seguridad y toca Poner PIN. Se pide al abrir la app en ese aparato.', 'Configuraciones'],
['olvide mi pin | no recuerdo el pin | se me olvido el pin', 'En la pantalla del PIN toca «Olvidé mi PIN». Por seguridad, la única salida es borrar los datos de ese aparato y recuperar tu copia de seguridad o lo sincronizado con tu cuenta. Asegúrate de tener una de las dos antes de borrar.', ''],
['como hago una copia de seguridad | como guardo mis datos | como respaldo la informacion | backup', 'Entra a Configuraciones › Respaldo y datos y toca Descargar copia de seguridad. Guarda ese archivo fuera del teléfono, por ejemplo en tu correo o tu nube.', 'Configuraciones'],
['como restauro una copia | como recupero mis datos | cambie de telefono | se me borraron los datos | pasar mis datos a otro telefono', 'Si tenías la sincronización encendida, entra con tu cuenta en el teléfono nuevo y tus datos bajan solos. Si no, en Configuraciones › Respaldo y datos toca Restaurar copia y elige tu archivo.', 'Configuraciones'],
['como uso grow en varios telefonos | como sincronizo | que es sincronizar | ver mis datos en la computadora | usar la app en dos aparatos', 'Entra con la misma cuenta en cada aparato y enciende «Sincronizar este aparato» en Configuraciones › WhatsApp y tus aparatos. Los cambios pasan solos cuando hay internet.', 'Configuraciones'],
['no sincroniza | mis datos no aparecen en el otro telefono | no se actualizan los datos | no me salen las ventas en el otro aparato', 'Revisa que los dos aparatos tengan internet, usen la misma cuenta y tengan encendido «Sincronizar este aparato» en Configuraciones. Si el servidor está fallando, tus datos se guardan en el aparato y suben cuando vuelva. No borres nada mientras tanto.', 'Configuraciones'],
['funciona sin internet | se puede usar sin internet | que pasa si se va el internet | grow sin conexion | que pasa si falla el servidor | que pasa si se cae cloudflare', 'Sí. Sin internet, o si falla el servidor, puedes vender, anotar gastos, ver inventario, balance y estadísticas, y preguntarme a mí. Todo se guarda en el aparato y se sincroniza cuando vuelva.\nLo que sí necesita internet: entrar por primera vez, leer facturas con foto, el catálogo, sincronizar y mandar WhatsApp.', ''],
['como instalo la app | descargar grow en el celular | poner grow en la pantalla de inicio | instalar en la computadora', 'Entra a Configuraciones › Instalar la app. En iPhone, abre Grow en Safari, toca Compartir y «Agregar a pantalla de inicio». En Android, usa el menú de Chrome › Instalar app.', 'Configuraciones'],
['como actualizo la app | no me sale la version nueva | que version tengo | ver lo nuevo', 'Se actualiza sola: cierra Grow por completo y ábrela otra vez con internet. En Configuraciones › Versión puedes tocar Buscar actualización y Ver lo nuevo.', 'Configuraciones'],
['como cambio mi contrasena | olvide mi contrasena | no puedo entrar a mi cuenta', 'Para entrar otra vez, toca «¿Olvidaste tu contraseña?» en la pantalla de entrar, escribe tu correo y te llega un código para poner una nueva. Si tu cuenta no tiene correo, pídele al dueño que te ponga una nueva en Configuraciones › Cuenta y seguridad.', ''],
['como salgo de la cuenta | cerrar sesion | cambiar de cuenta', 'Toca Salir en el menú, al lado de tu nombre, o entra a Configuraciones › Cuenta y seguridad › Salir de la cuenta. Antes, confirma que tus datos estén sincronizados o ten una copia.', 'Configuraciones'],
['como borro todos los datos | como empiezo de cero | borrar todo y empezar de nuevo | borrar todo | eliminar mi cuenta', 'En Configuraciones › Respaldo y datos está Borrar datos: eliges qué borrar. Descarga antes una copia de seguridad, porque no se puede recuperar sin ella. Eliminar mi cuenta está en Cuenta y seguridad.', 'Configuraciones'],
['como cambio el idioma | poner la app en ingles | cambiar a espanol', 'En la computadora toca English o Español al pie del menú; en el celular está en Más. Yo contesto en español.', ''],
['como quito la animacion | apagar la intro | quitar el logo al abrir', 'En Configuraciones › Tu negocio, en «Intro con el logo al abrir la app», toca Apagada.', 'Configuraciones'],
['la app esta lenta | la app no abre | se trabo la app | la app se quedo trabada | la app se congelo | la pantalla se queda en blanco | hay un error en la app', 'Cierra Grow por completo y ábrela otra vez. Si sigue igual, reinicia el aparato y revisa que tenga espacio libre. No borres los datos del navegador sin tener una copia de seguridad o la sincronización encendida: ahí están tus ventas.', ''],
['mis datos estan seguros | quien puede ver mis datos | es segura la app | privacidad', 'Tus datos se guardan en tu aparato y, si activas la sincronización, en tu cuenta. Los ves tú y las personas a las que les des acceso. Ponle PIN a la app y no compartas tu contraseña. En Configuraciones › Versión está la política de privacidad.', 'Configuraciones'],
['cuanto cuesta grow | que planes hay | precio de la suscripcion | es gratis la app | como pago la suscripcion', 'El primer mes es gratis. Después: Plan Básico, US$20 al mes, o Con IA, US$40 al mes. El cobro dentro de la app todavía no está activo.', 'Planes'],
['como uso el microfono | como hablo contigo | no me escucha el microfono | dar ordenes por voz', 'En XIOM.IA toca Hablar y di lo que quieres, o Llamar para conversar. Si no te oigo, permite el micrófono en los ajustes del navegador. En algunos teléfonos, convertir la voz en texto necesita internet; escribirme no.', 'XIOM.IA'],
['como te enseno una palabra | puedes aprender | como te enseno algo', 'Sí. Escríbeme «cuando escuches poyo es pollo», o «recuerda que las grandes son de harina». También puedes enseñarme pasos: escribe «aprende una orden».', ''],
['pedidos en linea | puedo vender por internet | mis clientes pueden pedir por internet | tienda en linea', 'Ese apartado está en desarrollo. Mientras tanto usa el Catálogo virtual en Inventario: tus clientes ven los productos y te escriben por WhatsApp.', 'Inventario'],
/* ---------- Conceptos y consejos del negocio ---------- */
['como calculo el precio de venta | a como vendo un producto | que precio le pongo | como pongo precio | cuanto debo cobrar por un producto', 'Suma todo lo que te cuesta una unidad: compra o ingredientes, empaque y transporte. Luego divide entre (1 − el margen que quieres).\nEjemplo: cuesta 60 y quieres ganar 40%: 60 ÷ 0.60 = 100.\nDespués compáralo con el precio de tu competencia. Pregúntame «si me cuesta 60 y quiero ganar 40%» y te lo calculo.', ''],
['que es el margen de ganancia | que es margen | diferencia entre margen y ganancia | como saco el margen', 'Margen es la parte del precio que te queda después del costo: (precio − costo) ÷ precio.\nSi vendes en 100 algo que te cuesta 60, ganas 40 y el margen es 40%. Con ese dinero todavía pagas alquiler, luz y sueldos.', ''],
['que es el punto de equilibrio | cuanto tengo que vender para no perder | cuanto debo vender para cubrir los gastos', 'Es lo que debes vender para no ganar ni perder: gastos fijos del mes ÷ margen.\nEjemplo: 30,000 de gastos fijos y 40% de margen: 30,000 ÷ 0.40 = 75,000 al mes. De ahí para arriba es ganancia.', ''],
['como aumento mis ventas | como vendo mas | consejos para vender mas | mis ventas estan bajas | como mejoro mis ventas | ideas para vender | mis ventas estan bajando que hago', 'Empieza por lo más fácil:\n1. Escríbeles a los clientes que dejaron de venir (pregúntame quiénes son).\n2. Ofrece algo más en cada venta: «¿le agrego…?».\n3. Arma un combo con lo que más se vende y algo que se mueve poco.\n4. Sube fotos buenas a tu estado de WhatsApp y comparte tu catálogo.\n5. Refuerza tu mejor día y haz una oferta en el más flojo.', ''],
['como consigo mas clientes | como hago publicidad | como promociono mi negocio | como me doy a conocer', 'Pide a tus clientes contentos que te recomienden y dales un detalle por traer a alguien. Publica seguido en WhatsApp e Instagram, con foto y precio. Pon el QR de tu catálogo en el mostrador y en las fundas. Prueba una sola cosa por semana y mira si subieron las ventas.', ''],
['como reduzco los gastos | como gasto menos | como ahorro en el negocio | bajar costos', 'Mira en qué se va el dinero (pregúntame «¿en qué gasto más?») y ataca primero el gasto más grande. Compara precio con dos proveedores, compra en cantidad solo lo que rota rápido y anota también los gastos pequeños: juntos pesan mucho.', ''],
['es bueno fiar | debo fiar | como manejo los fiados | como evito que me deban | no me quieren pagar | que hago si un cliente no me paga | un cliente no paga', 'Fía solo a quien conoces, con un límite y una fecha de pago. No le fíes más a quien tenga una deuda vieja. Recuérdales con respeto unos días antes; en Por cobrar tienes el mensaje listo. Lo fiado no es ganancia hasta que lo cobras.', 'Por cobrar'],
['como separo mi dinero del negocio | me gasto el dinero del negocio | cuanto me pago de sueldo | ponerme un sueldo', 'Ponte un sueldo fijo y anótalo como gasto en Sueldos. No saques de la caja sin anotarlo. Lo ideal es tener una cuenta para el negocio y otra para ti.', ''],
['cuanto inventario debo tener | cuando debo comprar mercancia | como evito quedarme sin mercancia | mercancia que no se vende', 'Compra según lo que vendes: si salen 10 a la semana y el proveedor tarda una, pide cuando te queden unas 15. Con lo que no se mueve, haz un combo o una oferta para recuperar el dinero. Pregúntame «¿qué no se ha vendido?».', 'Inventario'],
['que es el flujo de caja | vendo mucho pero no tengo dinero | por que no veo la ganancia | donde esta el dinero', 'Vender no es lo mismo que tener el dinero. Puede estar en fiados, en mercancía guardada o en gastos que no anotaste. Mira cuánto te deben, cuánto vale tu inventario y en qué gastas más: te lo digo si me preguntas.', ''],
['que hago con la ganancia | como invierto la ganancia | debo tomar un prestamo | es bueno coger un prestamo | como pago un prestamo | debo mucho dinero que hago', 'Un orden sano: primero paga las deudas caras, luego guarda para uno o dos meses de gastos, y después compra más de lo que mejor se vende. Un préstamo conviene solo si lo que te deja es claramente más que la cuota. Pide que te den por escrito el total a pagar.', ''],
['como atiendo mejor a los clientes | un cliente esta molesto | como manejo una queja', 'Escucha sin interrumpir, discúlpate por la molestia y ofrece una solución concreta: cambiarlo, arreglarlo o devolver el dinero. Luego escríbele para saber si quedó bien. Un cliente bien atendido vuelve.', ''],
['como trato a un empleado | un empleado llega tarde | problemas con un empleado | como manejo a mis empleados | como contrato a alguien', 'Habla en privado y con hechos: qué pasó, cuántas veces y cómo afecta. Pregunta la razón, acuerden algo concreto y ponle fecha para revisarlo. Reconoce también lo que hace bien. Para contratos, liquidación o despidos, consulta al Ministerio de Trabajo o a un abogado antes de decidir.', 'Trabajadores'],
['como abro un segundo negocio | cuando abro otra sucursal | como hago crecer mi negocio | quiero expandir el negocio', 'Antes de abrir otro, confirma tres cosas: que el primero deja ganancia todos los meses, que funciona sin que estés ahí todo el día, y que tienes guardados unos tres meses de gastos de los dos. Pregúntame cuánto ganaste cada mes para verlo con números.', ''],
['como borro un cliente | como elimino un cliente | como edito un cliente | cambiar el telefono de un cliente', 'Entra a Clientes y toca el cliente para cambiar sus datos, o el zafacón para eliminarlo. Sus ventas se quedan, pero sin su nombre; si te debe, cóbrale primero.', 'Clientes'],
['ayuda con los impuestos | como llevo mis impuestos | para que sirve impuestos | como uso impuestos', 'En Impuestos ves, mes por mes, el ITBIS que cobraste en ventas, el que te rebajan tus compras y lo que te toca entregar a la DGII. Para empezar: pon tu RNC, marca «Con comprobante fiscal» al cobrar y escanea tus facturas de compra. Al final del mes sacas el PDF para tu contador.', 'Impuestos'],
['como empiezo un negocio | como formalizo mi negocio | como saco el rnc | registrar mi empresa', 'Lo usual en República Dominicana: registrar el nombre comercial en ONAPI, el registro mercantil en la Cámara de Comercio y el RNC en la DGII. Si trabajas como persona física, puedes registrarte en la DGII con tu cédula. Los costos y requisitos cambian: confírmalos en esas oficinas o con un contador.', ''],
['como ahorro dinero | consejos para ahorrar | como hago un presupuesto', 'Aparta el ahorro el mismo día que cobras, no al final. Una guía sencilla: 50% necesidades, 30% gustos y 20% ahorro o deudas; ajústala a tu realidad. Anota todo un mes y verás qué puedes recortar.', ''],
['escribeme un anuncio | hazme una publicidad | texto para instagram | mensaje para promocionar | anuncio para whatsapp', 'Copia este y cambia lo que está entre corchetes:\n«¡Hoy tenemos [producto] a solo [precio]! Calidad de la buena y te atendemos con gusto. Escríbenos ahora y aparta el tuyo. [Tu negocio] · [teléfono]».\nPonle una foto clara y publícalo cuando tus clientes están más en el teléfono: al mediodía o al final de la tarde.', ''],
/* ---------- Conversación ---------- */
['quien eres | como te llamas | que eres | eres una persona | eres un robot | quien te creo', 'Soy XIOM.IA, el asistente de Grow. Anoto ventas y gastos, te doy los números de tu negocio y te explico cómo usar la app. No soy una persona.', ''],
['gracias | muchas gracias | te lo agradezco', '¡A la orden! Aquí estoy para lo que necesites.', ''],
['adios | hasta luego | nos vemos | bye | hasta manana | chao', '¡Hasta luego! Que te vaya bien en el negocio.', ''],
['como estas | todo bien | como te va | que haces', '¡Muy bien, gracias! Listo para trabajar. ¿Qué anotamos?', ''],
['eres bueno | excelente trabajo | te quiero | eres el mejor', '¡Gracias! Me alegra ayudarte.', ''],
['no sirves | eres malo | no entiendes nada', 'Disculpa. Dímelo con otras palabras o toca una de las preguntas y lo intento de nuevo.', ''],
['cuentame un chiste | dime un chiste | hazme reir', '—¿Me fía hasta mañana?\n—Claro, vuelva mañana y le fío.', ''],
];

/* ---------- Encontrar la respuesta que más se parece ---------- */
const VACIAS = new Set('de del la el los las lo un una unos unas y o a al en con por para que como cual cuales es son se me mi mis tu te ti su sus yo si ya eso esto esa ese esta este hay ser hacer hago hace puedo puede puedes quiero necesito debo donde cuando app grow oye bot bod xiom xiomia ia favor porfa ahi aqui muy algo favor dime explicame explica'.split(' '));
/* Distintas maneras de decir lo mismo → una sola palabra */
const IGUAL = {};
('crear:creo,crea,agregar,agrego,agrega,anadir,anado,meter,meto,nuevo,nueva,registrar,registro,registra,anotar,anoto,anota,poner,pongo,pone,ingresar,ingreso,apuntar,apunto,guardar,guardo;borrar:borro,borra,borre,eliminar,elimino,elimina,quitar,quito,quita,anular,anulo,suprimir,cancelar;editar:edito,edita,corregir,corrijo,modificar,modifico,cambiar,cambio,cambia,arreglar,arreglo,equivoque;' +
 'producto:productos,articulo,articulos,prenda,item,items;inventario:stock,existencia,existencias;venta:ventas,vender,vendo,vende;gasto:gastos,egreso,egresos;cliente:clientes,comprador;empleado:empleados,trabajador,trabajadores,ayudante,vendedor;factura:facturas,recibo,recibos,ticket;telefono:telefonos,celular,movil,aparato,aparatos;' +
 'fiado:fiados,fiar,fio,fie,fiao,credito,fiada;deuda:deudas,debe,deben,debia,debo;pagar:pago,pagos,paga,pagado,pagaron;cobrar:cobro,cobra;contrasena:clave,password;dinero:plata,cuartos,efectivo;itbis:impuesto,impuestos,taxes;comprobante:comprobantes,ncf;foto:fotos,imagen;precio:precios;internet:conexion,wifi,senal,offline;' +
 'reporte:reportes,informe;ganancia:ganancias,ganar,gano,gane;copia:respaldo,respaldar,backup;instalar:instalo,descargar,descargo,bajar;abrir:abro,abre;cerrar:cierro,cierra,cierre;cuadrar:cuadra,cuadre,cuadro,descuadre;imprimir:imprimo;escanear:escaneo;cantidad:cantidades,unidades;proveedor:proveedores,suplidor;catalogo:catalogos;enviar:envio,mandar,mando,manda;' +
 'sincronizar:sincronizo,sincroniza,sincronizacion;descuento:descuentos,rebaja,oferta;devolucion:devolvio,devolver,devolvieron;declarar:declaro,declaracion;grafica:graficas,estadistica,estadisticas;olvide:olvido,olvidado,recuerdo;consejo:consejos,ideas;caja:cajas').split(';').forEach(g => { const [k, l] = g.split(':'); IGUAL[k] = k; l.split(',').forEach(w => { IGUAL[w] = k; }); });
const raiz = w => IGUAL[w] || (w.length > 4 ? w.replace(/(es|s)$/, '') : w);
const VOC = new Map(), PREG = [];
GUIA.forEach(([ej], i) => ej.split('|').forEach((f, k) => {
  const pal = new Set(f.trim().split(' ').filter(w => !VACIAS.has(w)).map(raiz)); PREG.push({ i, pal, principal: !k, texto: f.trim() });
  pal.forEach(w => VOC.set(w, (VOC.get(w) || 0) + 1));
}));
const peso = w => Math.log(1 + PREG.length / (1 + (VOC.get(w) || 0)));
/* Una letra de más, de menos o cambiada: «inventrio», «fatura» */
function casi(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i); return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
const corrige = w => { const r = raiz(w); if (VOC.has(r) || w.length < 5) return r; for (const v of [...VOC.keys(), ...Object.keys(IGUAL)]) if (v.length > 4 && casi(w, v)) return raiz(v); return r; };
const limpiar = t => botNorm(t).replace(/[^a-z0-9ñ% ]+/g, ' ').replace(/\s+/g, ' ').trim();
function puntos(t) {
  const n = limpiar(t), q = new Set(n.split(' ').filter(w => w && !VACIAS.has(w)).map(corrige)), mejor = new Map();
  const tq = [...q].reduce((a, w) => a + peso(w), 0);
  for (const p of PREG) {
    let s; if (n === p.texto) s = 2; else {
      if (!q.size || !p.pal.size) continue; let c = 0, tp = 0; p.pal.forEach(w => { tp += peso(w); if (q.has(w)) c += peso(w); }); if (!c) continue;
      const a = c / tp, b = c / tq; s = 2 * a * b / (a + b) * (b < .5 ? .7 : 1);
    }
    if (s > (mejor.get(p.i) || 0)) mejor.set(p.i, s);
  }
  return [...mejor].map(([i, s]) => ({ i, s })).sort((a, b) => b.s - a.s);
}
const decir = i => { const [, texto, abre] = GUIA[i]; return { texto, opciones: abre ? ['Abre ' + abre] : [] }; };
/* Pide que le expliquen algo, no un número: «cómo…», «qué es…», «para qué…», «no puedo…» */
const EXPLICA = /^(?:(?:oye|bot|bod|y|ok|bueno|mira|hola|buenas|xiom|por favor|dime|dame|explicame|explica|quiero saber|necesito saber|me puedes decir|sabes)\s+)*(?:como (?!va\b|vamos\b|voy\b|estoy\b|estamos\b|me fue|nos fue|fue\b|anda\b|cerro)|que (?:es(?! lo que| el producto)|son|significa|hago|pasa|precio le|facturas|planes|version|version)\b|quien (?:eres|te creo)|para que\b|donde (?:esta|estan|veo|pongo|encuentro|se)|por que\b|puedo\b|se puede\b|se pueden\b|debo\b|es (?:bueno|segura|gratis)|(?:borrar|eliminar|editar|cambiar|corregir|crear|instalar|sincronizar|compartir|escanear)\b|cuando (?:se paga|pago|declaro|debo|tengo)|hasta (?:que dia|cuando)|cual es la diferencia|diferencia\b|consejos?\b|ideas?\b|ayudame (?:a|con)\b|me puedes ayudar\b|necesito\b|no (?:puedo|me deja|me sale|me salen|me cuadra|sincroniza|funciona|abre|recuerdo|se como)|olvide\b|se me (?:olvido|borro|borraron)|me equivoque\b|quiero (?:cambiar|borrar|editar|poner|agregar|crear|saber como|aprender)|ensename a\b|funciona\b|cuanto (?:cuesta grow|cuesta la app|es el itbis))/;
function guia(t, minimo = .62) {
  const l = puntos(t); if (!l.length || l[0].s < minimo) return null;
  return decir(l[0].i);
}
const mayus1 = s => s.charAt(0).toUpperCase() + s.slice(1);
const TILDES = { como: 'cómo', que: 'qué', donde: 'dónde', cuando: 'cuándo', cuanto: 'cuánto', quien: 'quién' };
const bonita = i => { const f = GUIA[i][0].split('|')[0].trim(), w = f.split(' '); const b = f.replace(/\b(credito|telefono|catalogo|articulo|numero|pagina|contrasena|electronica|regimen|codigo|animacion|graficas|credito|itbis|rnc|ncf|pin|rst|mas|esta|grow)\b/g, x => ({ credito: 'crédito', telefono: 'teléfono', catalogo: 'catálogo', articulo: 'artículo', contrasena: 'contraseña', electronica: 'electrónica', regimen: 'régimen', codigo: 'código', animacion: 'animación', graficas: 'gráficas', itbis: 'ITBIS', rnc: 'RNC', ncf: 'NCF', pin: 'PIN', rst: 'RST', mas: 'más', esta: 'está', grow: 'Grow' }[x] || x)); return TILDES[w[0]] ? '¿' + mayus1(TILDES[w[0]] + b.slice(w[0].length)) + '?' : mayus1(b); };
function parecidas(t) {
  const l = puntos(t).filter(x => x.s >= .2).slice(0, 3).map(x => bonita(x.i));
  return l.length ? l : ['¿Qué puedes hacer?', 'Hazme un resumen', '¿Quién me debe?', '¿Cómo hago una venta?'];
}

/* ---------- Fechas: «la semana pasada», «en noviembre», «el lunes», «el 15 de diciembre», «los últimos 10 días» ---------- */
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
const suma = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const NUMS = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, quince: 15, veinte: 20, treinta: 30 };
function periodo(n) {
  const h = parseYmd(hoy()), r = (a, b, nom, x = {}) => ({ a: ymd(a), b: ymd(b), nom, ...x }), lunes = suma(h, -((h.getDay() + 6) % 7)), Y = h.getFullYear(), M = h.getMonth(); let m;
  if (/\b(anteayer|antier|antes de ayer)\b/.test(n)) return r(suma(h, -2), suma(h, -2), 'anteayer', { nuevo: 1 });
  if (/\bayer\b/.test(n)) return r(suma(h, -1), suma(h, -1), 'ayer');
  if (/\bsemana (pasada|anterior)\b|\b(pasada|ultima) semana\b/.test(n)) return r(suma(lunes, -7), suma(lunes, -1), 'la semana pasada', { nuevo: 1 });
  if (/\bmes (pasado|anterior)\b|\b(pasado|ultimo) mes\b/.test(n)) return r(new Date(Y, M - 1, 1), new Date(Y, M, 0), 'el mes pasado', { nuevo: 1 });
  if (/\bano (pasado|anterior)\b|\b(pasado|ultimo) ano\b/.test(n)) return r(new Date(Y - 1, 0, 1), new Date(Y - 1, 11, 31), 'el año pasado', { nuevo: 1 });
  if ((m = n.match(/\bultim[oa]s (\d+|[a-z]+) (dias?|semanas?|meses|mes)\b/))) { const c = Math.min(3650, +m[1] || NUMS[m[1]] || 0); if (c) return r(m[2][0] === 'm' ? suma(new Date(Y, M - c, h.getDate()), 1) : suma(h, 1 - c * (m[2][0] === 's' ? 7 : 1)), h, 'en los últimos ' + c + ' ' + m[2].replace('dia', 'día'), { nuevo: 1 }); }
  if ((m = n.match(/\bhace (\d+|[a-z]+) dias?\b/))) { const c = +m[1] || NUMS[m[1]] || 0; if (c) return r(suma(h, -c), suma(h, -c), 'hace ' + c + (c === 1 ? ' día' : ' días'), { nuevo: 1 }); }
  const nm = MESES.findIndex(x => new RegExp('\\b' + x + '\\b').test(n)), am = n.match(/\b(20\d\d)\b/);
  if ((m = n.match(/\b(?:el|dia) (\d{1,2})(?: de ([a-z]+))?\b/)) && +m[1] >= 1 && +m[1] <= 31) {
    const k = m[2] ? MESES.indexOf(m[2]) : M; if (k >= 0) { let y = am ? +am[1] : Y, d = new Date(y, k, +m[1]); if (d > h && !am) d = m[2] ? new Date(y - 1, k, +m[1]) : new Date(y, k - 1, +m[1]); if (d.getDate() === +m[1]) return r(d, d, 'el ' + d.getDate() + ' de ' + MESES[d.getMonth()], { nuevo: 1 }); }
  }
  if (nm >= 0) { const y = am ? +am[1] : nm > M ? Y - 1 : Y; return r(new Date(y, nm, 1), new Date(y, nm + 1, 0), 'en ' + MESES[nm] + (y !== Y ? ' de ' + y : ''), { nuevo: 1 }); }
  const nd = DIAS.findIndex(x => new RegExp('\\b(el|este|del) ' + x + '\\b').test(n));
  if (nd >= 0) { let d = suma(h, -((h.getDay() - nd + 7) % 7)); if (ymd(d) === hoy() && /pasado/.test(n)) d = suma(d, -7); return r(d, d, 'el ' + BOT_DIAS[nd] + ' ' + d.getDate(), { nuevo: 1 }); }
  if (/\bsemana\b/.test(n)) return r(lunes, h, 'esta semana'); if (/\bmes\b/.test(n)) return r(new Date(Y, M, 1), h, 'este mes');
  if (am) return r(new Date(+am[1], 0, 1), new Date(+am[1], 11, 31), 'en ' + am[1], { nuevo: 1 });
  if (/\bano\b/.test(n)) return r(new Date(Y, 0, 1), h, 'este año');
  if (/\b(en total|desde siempre|todo el tiempo|historico)\b/.test(n)) return { a: '0000', b: '9999', nom: 'en total' };
  if (/\bhoy\b/.test(n)) return r(h, h, 'hoy');
  return null;
}
const en = p => S.movimientos.filter(m => { const f = (m.fecha || '').slice(0, 10); return f >= p.a && f <= p.b; });
const veces = (n, u, v) => n + ' ' + (n === 1 ? u : v);
const lista = (l, f, max = 8) => l.slice(0, max).map(x => '• ' + f(x)).join('\n') + (l.length > max ? '\n…y ' + (l.length - max) + ' más.' : '');
const pct = x => Math.round(x * 100) + '%';
/* Producto nombrado en una pregunta: la palabra completa, no una parecida («camisa» no es «camiseta») */
const sing = w => w.length > 4 ? w.replace(/(ces)$/, 'z').replace(/([rlndj])es$/, '$1').replace(/s$/, '') : w.replace(/s$/, '');
const RELLENO = /\b(cuant\w*|que|cual|como|de|del|la|el|los|las|un|una|me|se|a|en|hay|he|ha|hoy|ayer|esta|este|semana|mes|ano|pasad[oa]|total|vend\w*|vale|valen|cuesta|cuestan|precio|costo|margen|gano|deja|tengo|quedan?|por|cada|es|son|cobro|todavia)\b/g;
function producto(n) {
  const solo = limpiar(n).replace(RELLENO, ' ').trim(), directo = solo && botProducto(solo); if (directo) return directo;
  const q = new Set(limpiar(n).split(' ').map(sing)); let mejor = null;
  for (const p of S.productos) {
    const w = limpiar(p.nombre).split(' ').filter(x => x.length > 2 && !/^(con|del|para|las|los)$/.test(x)).map(sing); if (!w.length) continue;
    const c = w.filter(x => q.has(x)).length; if (!c || (!q.has(w[0]) && c < w.length)) continue;
    const s = c * 2 + c / w.length + (q.has(w[0]) ? .5 : 0); if (!mejor || s > mejor.s) mejor = { p, s };
  }
  return mejor && mejor.p;
}
function porProducto(ms) {
  const o = {}; ms.forEach(m => m.tipo === 'venta' && (m.items || []).forEach(i => { const x = o[i.nombre] ||= { n: i.nombre, u: 0, t: 0, g: 0, costo: false }; x.u += i.cant; x.t += i.cant * i.precio; if (i.costo) { x.costo = true; x.g += i.cant * (i.precio - i.costo); } }));
  return Object.values(o);
}
const vendido = t => t.ventas + t.porCobrar;
let ultima = '';
/* Contesta con los números de la app, o null si la pregunta no es de aquí */
function datos(t) {
  let n = limpiar(t).replace(/^(?:(?:oye|bot|bod|ok|bueno|mira|xiom|dime|por favor|me puedes decir|sabes)\s+)+/, '');
  /* «¿y ayer?», «¿y la semana pasada?»: la misma pregunta de antes, con otra fecha */
  let sigue = false;
  if (/^y\b/.test(n) && n.split(' ').length <= 7 && periodo(n) && ultima && !/\b(vend|gast|gan|deb|clien)/.test(n)) { sigue = true; n = ultima + ' ' + n.replace(/^y\s+/, ''); }
  const P = periodo(n), p = P || { ...periodo('hoy') }, hay = rx => rx.test(n), T = () => totales(en(p));
  const recuerda = () => { ultima = n.replace(/\b(de |en |el |la |los |las |del )?(hoy|ayer|anteayer|antier|(esta |este )?(semana|mes|ano)( (pasad[oa]|anterior))?|ultim[oa]s \w+ \w+)\b/g, ' ').replace(new RegExp('\\b(en |de )?(' + MESES.join('|') + ')( de)?( 20\\d\\d)?\\b', 'g'), ' ').replace(/\b(el|este|del) (lunes|martes|miercoles|jueves|viernes|sabado|domingo)( pasado)?\b/g, ' ').replace(/\s+/g, ' ').trim(); };
  let m;
  /* Reloj */
  if (hay(/\bque hora (es|son)\b/)) return 'Son las ' + new Date().toLocaleTimeString('es-DO', { hour: 'numeric', minute: '2-digit' }).replace(/\.$/, '') + '.';
  if (hay(/\b(que (dia|fecha) es|a (cuanto|como) estamos|fecha de hoy)\b/)) return 'Hoy es ' + new Date().toLocaleDateString('es-DO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + '.';
  /* Precio para ganar tanto: «si me cuesta 60 y quiero ganar 40%» */
  if ((m = n.match(/\bcuesta\D{0,12}(\d+(?:\.\d+)?)\D+gan\w*\D{0,8}(\d+(?:\.\d+)?)\s*(%|por ?ciento)/)) || (m = String(t).toLowerCase().replace(/(\d),(?=\d{3})/g, '$1').match(/cuesta\D{0,12}(\d+(?:\.\d+)?)\D+gan\w*\D{0,8}(\d+(?:\.\d+)?)\s*(%|por ?ciento)/))) {
    const c = +m[1], g = +m[2] / 100; if (g >= 1) return 'Un margen no puede llegar a 100% del precio. Dime uno menor, por ejemplo 40%.';
    return `Véndelo en ${money(redondear(c / (1 - g)))}: te cuesta ${money(c)}, ganas ${money(redondear(c / (1 - g) - c))} y eso es ${m[2]}% del precio.\nSi lo que quieres es sumarle ${m[2]}% al costo, sería ${money(redondear(c * (1 + g)))}.`;
  }
  if (hay(/\b(debo|tengo que|falta por|me falta) cobrar\b/)) return botConsulta('por_cobrar', 'hoy');
  /* Las ventas no guardan quién las hizo: eso está en Historial */
  if (hay(/\b(vendio|vendieron|ha vendido|cobro)\b/) && ((S.trabajadores || []).some(x => (' ' + n + ' ').includes(' ' + limpiar(x.nombre).split(' ')[0] + ' ')) || hay(/\b(emplead|trabajador|vendedor)/))) return 'No separo los totales de venta por persona. En Historial puedes elegir a cada usuario y ver las ventas que registró.';
  /* Impuestos */
  if (hay(/\bitbis\b|\bimpuestos?\b|\bdgii\b/) && hay(/\bcuanto|\bdebo|\btengo|\bllevo|\btoca|\bsaldo/) && !hay(/\bcuanto es el itbis\b/)) {
    if (esPersonal()) return null; const ym = p.a !== '0000' && P ? p.a.slice(0, 7) : ymMes(), x = itbisMes(ym), nom = P && P.nom !== 'hoy' ? P.nom : 'este mes';
    if (enRST()) return `Estás en el Régimen Simplificado: el ITBIS no se calcula restando compras. En ventas con comprobante ${nom} hay ${mc(x.cob)} de ITBIS.`;
    return (x.favor ? `Tienes ${mc(x.favor)} a tu favor ${nom}.` : x.pagar ? `Llevas ${mc(x.pagar)} de ITBIS por entregar ${nom}. Se declara hasta el ${fechaCorta(sumaMes(ym, 1) + '-20')}.` : `No hay ITBIS por entregar ${nom}.`) + `\n• De tus ventas: ${mc(x.cob)}\n• Rebaja por compras: ${mc(x.ade)}` + (x.ant ? `\n• Saldo a favor de antes: ${mc(x.ant)}` : '') + '\nSolo cuenta lo que registraste con comprobante.';
  }
  /* Comparar con el período anterior, hasta el mismo día */
  if (hay(/\b(compara\w*|comparacion|versus|vs|mejor que|peor que|mas que|menos que|vend\w* mas o menos|vend\w* (mas|menos)\b.*\bque|(subiendo|bajando)|subieron|bajaron|crecido|creciendo)\b/) && !hay(/\bque (dia|producto|cliente)\b/)) {
    const h = parseYmd(hoy()), mes = hay(/\bmes\b/) || !hay(/\bsemana\b|\bayer\b|\bhoy\b/), sem = hay(/\bsemana\b/); let a, b, na, nb;
    if (sem) { const l = suma(h, -((h.getDay() + 6) % 7)); a = { a: ymd(l), b: hoy() }; b = { a: ymd(suma(l, -7)), b: ymd(suma(h, -7)) }; na = 'Esta semana'; nb = 'la semana pasada hasta el mismo día'; }
    else if (mes) { const Y = h.getFullYear(), M = h.getMonth(), fin = new Date(Y, M, 0).getDate(); a = { a: ymd(new Date(Y, M, 1)), b: hoy() }; b = { a: ymd(new Date(Y, M - 1, 1)), b: ymd(new Date(Y, M - 1, Math.min(h.getDate(), fin))) }; na = 'Este mes'; nb = 'el mes pasado hasta el mismo día'; }
    else { a = { a: hoy(), b: hoy() }; b = { a: ymd(suma(h, -1)), b: ymd(suma(h, -1)) }; na = 'Hoy'; nb = 'ayer completo'; }
    const g = hay(/\bgast/), va = totales(en(a)), vb = totales(en(b)), x = g ? va.gastos + va.porPagar : vendido(va), y = g ? vb.gastos + vb.porPagar : vendido(vb), v = g ? 'gastado' : 'vendido';
    return `${na} llevas ${v} ${money(x)}; ${nb}, ${money(y)}.\n` + (!y ? 'Todavía no hay con qué comparar.' : x === y ? 'Vas igual.' : `Vas ${money(Math.abs(x - y))} ${x > y ? 'por encima' : 'por debajo'} (${pct(Math.abs(x - y) / y)} ${x > y ? 'más' : 'menos'}).`);
  }
  /* Cómo cerrará el mes al ritmo que va */
  if (hay(/\b(cerrare|cerrar|terminare|terminar|acabare|proyeccion|a este ritmo|cuanto (voy a|vamos a)? ?vend\w* (este|en el|al) mes)\b/) && hay(/\bmes\b/) && !hay(/\bvendi\b|\bcaja\b/)) {
    const h = parseYmd(hoy()), d = h.getDate(), fin = new Date(h.getFullYear(), h.getMonth() + 1, 0).getDate(), v = vendido(totales(en(periodo('mes'))));
    return d < 3 || !v ? 'Todavía hay muy pocos días de este mes para calcularlo.' : `Llevas ${money(v)} en ${d} días. A este ritmo cerrarías el mes cerca de ${money(Math.round(v / d * fin))}. Es un cálculo sencillo, no una promesa.`;
  }
  /* Trabajadores */
  if (hay(/\b(empleados?|trabajador(es)?|nomina|sueldos?)\b/) && hay(/\bcuant|\bque sueldo|\btotal/) && !hay(/\bgast/)) {
    const l = (S.trabajadores || []).filter(x => x.activo !== false); if (!l.length) return 'No tienes trabajadores registrados. Agrégalos en Trabajadores.';
    return `Tienes ${veces(l.length, 'trabajador activo', 'trabajadores activos')}:\n` + lista(l, x => `${x.nombre}: ${money(x.sueldo)} por ${FREC[x.frecuencia][2]}`) + `\nEn sueldos son unos ${money(Math.round(l.reduce((a, x) => a + x.sueldo * FREC[x.frecuencia][1], 0)))} al mes.`;
  }
  /* Clientes */
  if (hay(/\bclientes?\b/) && hay(/\b(mejor(es)?|mas (compran?|gastan?|vienen?)|top|principales|fiel(es)?|quien me compra mas)\b/) || hay(/\bquien(es)? (me )?compran? mas\b/)) {
    const q = P || { a: '0000', b: '9999', nom: 'en total' }, o = {}; en(q).forEach(x => { if (x.tipo === 'venta' && x.cliente) { const c = o[clave(x.cliente)] ||= { n: x.cliente, t: 0, v: 0 }; c.t += x.total; c.v++; } }); const l = Object.values(o).sort((a, b) => b.t - a.t);
    return l.length ? `Tus mejores clientes ${q.nom}:\n` + l.slice(0, 5).map((c, i) => `${i + 1}. ${c.n}: ${money(c.t)} (${veces(c.v, 'compra', 'compras')})`).join('\n') : `No hay ventas con nombre de cliente ${q.nom}.`;
  }
  if (hay(/\bquien\b.*\bmas\b.*\b(debe|deuda)|\bquien (me )?debe mas\b|\bdeuda mas (vieja|antigua|grande|alta)\b|\bfiados? (mas )?(viejos?|antiguos?|atrasados?|vencidos?)\b|\bdeudas? (viejas?|atrasadas?|vencidas?)\b/)) {
    const l = S.movimientos.filter(x => x.tipo === 'venta' && pendiente(x)); if (!l.length) return 'Nadie te debe nada.';
    if (hay(/viej|antigu|atrasad|vencid/)) return 'Los fiados más viejos:\n' + lista(l.sort((a, b) => a.fecha.localeCompare(b.fecha)), x => `${x.cliente || 'Sin nombre'}: ${money(x.total)}, desde el ${fechaCorta(x.fecha.slice(0, 10))}`, 6);
    const c = contactos('venta').filter(x => x.deuda)[0]; return c ? `Quien más te debe es ${c.n}: ${money(c.deuda)}.` : 'Hay fiados sin nombre de cliente. Míralos en Por cobrar.';
  }
  /* Última venta o gasto, y el más grande */
  if ((m = n.match(/\bultim[oa] (venta|gasto|compra)\b|\b(?:venta|gasto) mas (?:grande|alt[oa])\b|\bmayor (?:venta|gasto)\b/))) {
    const v = !/gasto|compra/.test(m[0]), l = (P ? en(P) : S.movimientos).filter(x => x.tipo === (v ? 'venta' : 'gasto')); if (!l.length) return v ? 'No hay ventas registradas.' : 'No hay gastos registrados.';
    const x = l.reduce((a, b) => (/ultim/.test(m[0]) ? b.fecha >= a.fecha : b.total > a.total) ? b : a);
    return `${/ultim/.test(m[0]) ? (v ? 'Tu última venta' : 'Tu último gasto') : (v ? 'Tu venta más grande' : 'Tu gasto más grande')}: ${money(x.total)} el ${fechaCorta(x.fecha.slice(0, 10))}\n• ${v ? resumenItems(x) + (x.cliente ? ' · ' + x.cliente : '') : x.concepto + ' (' + x.categoria + ')'}${pendiente(x) ? '\n• ' + (v ? 'Todavía no lo han pagado.' : 'Todavía no lo has pagado.') : ''}`;
  }
  /* Inventario entero */
  if (hay(/\b(cuanto (vale|tengo en|cuesta)|valor (de|del)|dinero en)\b.*\b(inventario|mercancia|stock)\b/)) {
    const l = S.productos.filter(x => x.stock > 0); if (!l.length) return 'Ningún producto tiene cantidad en el inventario.'; const v = l.reduce((a, x) => a + x.stock * x.precio, 0), c = l.reduce((a, x) => a + x.stock * (x.costo || 0), 0), sin = l.filter(x => !x.costo).length;
    return `Tu inventario vale ${money(v)} a precio de venta${c ? ` y te costó ${money(c)}` : ''} (${veces(l.reduce((a, x) => a + x.stock, 0), 'unidad', 'unidades')}).` + (sin ? `\n${veces(sin, 'producto no tiene', 'productos no tienen')} el costo puesto.` : '');
  }
  if (hay(/\b(agotad\w*|se acabo|se acabaron|acabando|poco inventario|por acabarse|debo comprar|que compro|reponer|hace falta comprar)\b/) && !hay(/\bpor que\b/)) {
    const l = S.productos.filter(x => x.stock != null), a = l.filter(x => x.stock <= 0), b = l.filter(x => x.stock > 0 && x.stock <= 5).sort((x, y) => x.stock - y.stock); if (!l.length) return 'Ningún producto lleva cantidad en el inventario todavía.';
    return !a.length && !b.length ? 'Todo tiene más de 5 unidades. No hay nada por acabarse.' : [a.length && 'Agotados: ' + a.map(x => x.nombre).join(', ') + '.', b.length && 'Quedan pocos:\n' + lista(b, x => `${x.nombre}: ${x.stock}`, 10)].filter(Boolean).join('\n');
  }
  if (hay(/\bcuantos? (productos|articulos|servicios) (tengo|hay|vendo)\b/)) return `Tienes ${veces(S.productos.length, 'producto', 'productos')} en el inventario` + (S.productos.some(x => x.stock > 0) ? `, con ${veces(S.productos.reduce((a, x) => a + Math.max(0, x.stock || 0), 0), 'unidad', 'unidades')} en total.` : '.');
  if (hay(/\b(producto|articulo)s? mas (car|barat)|\bmas (caro|barato)\b/) && S.productos.length) { const c = hay(/\bcar/), l = [...S.productos].sort((a, b) => c ? b.precio - a.precio : a.precio - b.precio); return `${c ? 'Lo más caro' : 'Lo más barato'} que vendes:\n` + lista(l.slice(0, 3), x => `${x.nombre}: ${money(x.precio)}`); }
  /* Lo que no se mueve, lo que menos se vende y lo que más deja */
  if (hay(/\bno (se )?(ha|han|he) vend\w*|\bno se vend\w*|\bsin vender\b|\bno (se )?mueve\w*|\bno rota\w*|\bestancad/)) {
    const d = P && P.nom !== 'hoy' ? P : { a: ymd(suma(parseYmd(hoy()), -29)), b: hoy(), nom: 'en los últimos 30 días' }, v = new Set(porProducto(en(d)).map(x => x.n)), l = S.productos.filter(x => !v.has(x.nombre));
    return !S.productos.length ? 'Todavía no tienes productos.' : l.length ? `No se han vendido ${d.nom}:\n` + lista(l, x => x.nombre + (x.stock > 0 ? ` (quedan ${x.stock})` : ''), 12) : `Todos tus productos se han vendido ${d.nom}.`;
  }
  if (hay(/\bmenos (vendid|se vend)|\bse vende menos\b|\bpeor producto\b/)) { const q = P || periodo('mes'), l = porProducto(en(q)).sort((a, b) => a.u - b.u); return l.length ? `Lo que menos se vendió ${q.nom}:\n` + lista(l.slice(0, 5), x => `${x.n}: ${x.u}`) + '\nPara ver lo que no se vendió nada, pregúntame «¿qué no se ha vendido?».' : `No hay ventas ${q.nom}.`; }
  if (hay(/\b(mas (rentable|ganancia|gano|deja|me deja|dinero)|mejor margen|mas margen|gano mas)\b/) && hay(/\b(producto|que|cual|articulo)/)) {
    const q = P || periodo('mes'), l = porProducto(en(q)).filter(x => x.costo).sort((a, b) => b.g - a.g); return l.length ? `Lo que más ganancia te dejó ${q.nom}, sin contar otros gastos:\n` + lista(l.slice(0, 5), x => `${x.n}: ${money(x.g)} (${x.u} vendidas)`) : 'Para saberlo necesito el costo de tus productos. Ponlo en Inventario, tocando cada uno.';
  }
  /* Gastos por categoría */
  if (hay(/\b(en que (se )?(me )?(gast\w*|va)( el)?( dinero)?|gast\w* mas|mayor(es)? gastos?|gastos? por categoria|donde se va el dinero)\b/) && !hay(/\braro/)) {
    const q = P || periodo('mes'), o = {}; en(q).forEach(x => { if (x.tipo === 'gasto') o[x.categoria || 'Otros'] = (o[x.categoria || 'Otros'] || 0) + x.total; }); const l = Object.entries(o).sort((a, b) => b[1] - a[1]), s = l.reduce((a, x) => a + x[1], 0);
    recuerda(); return l.length ? `En esto se fue el dinero ${q.nom} (${money(s)}):\n` + lista(l, ([k, v]) => `${k}: ${money(v)} (${pct(v / s)})`) : `No hay gastos ${q.nom}.`;
  }
  if (hay(/\b(gaste|gastado|gastamos|gasto|pague|pagado)\b/) && hay(/\bcuanto\b/) && (m = n.match(/\b(?:en|de) ([a-z ]+)$/))) {
    const q0 = m[1].replace(/\b(hoy|ayer|esta|este|la|el|semana|mes|ano|pasad[oa]|total|los|ultimos|dias)\b/g, ' ').trim(), k = q0.split(/\s+/).filter(w => w.length > 2).map(sing);
    if (k.length && MESES.indexOf(q0) < 0) { const q = P || periodo('mes'), l = en(q).filter(x => { const y = limpiar((x.concepto || '') + ' ' + (x.categoria || '') + ' ' + (x.proveedor || '')).split(' ').map(sing); return x.tipo === 'gasto' && k.some(w => y.includes(w)); }); if (l.length || S.movimientos.some(x => x.tipo === 'gasto' && limpiar((x.concepto || '') + ' ' + (x.categoria || '')).split(' ').map(sing).some(w => k.includes(w)))) { recuerda(); return `En ${q0} gastaste ${money(l.reduce((a, x) => a + x.total, 0))} ${q.nom} (${veces(l.length, 'gasto', 'gastos')}).`; } }
  }
  /* Por método de pago */
  if ((m = n.match(/\b(transferencias?|tarjetas?|efectivo)\b/)) && hay(/\b(vend\w*|cobr\w*|entro|entraron|recib\w*|pagaron)\b/) && hay(/\bcuant/)) { const me = /^tr/.test(m[1]) ? 'Transferencia' : /^ta/.test(m[1]) ? 'Tarjeta' : 'Efectivo', l = en(p).filter(x => x.tipo === 'venta' && !pendiente(x) && x.metodo === me); recuerda(); return `En ${me.toLowerCase()} cobraste ${money(l.reduce((a, x) => a + x.total, 0))} ${p.nom} (${veces(l.length, 'venta', 'ventas')}).`; }
  /* Promedios y mejor hora */
  if (hay(/\bpromedio\b|\bpor venta\b|\bcada venta\b/)) { const q = P || periodo('mes'), x = totales(en(q)), d = new Set(en(q).filter(y => y.tipo === 'venta').map(y => y.fecha.slice(0, 10))).size; return x.nVentas ? `${mayus1(q.nom)}, cada venta es en promedio de ${money(redondear(vendido(x) / x.nVentas))}. Los días que vendes, haces unos ${money(Math.round(vendido(x) / d))} por día.` : `No hay ventas ${q.nom}.`; }
  if (hay(/\b(que|cual) horas?\b.*\b(mas|mejor|vend)|\bmejor(es)? horas?\b|\bhora pico\b/)) { const o = {}; S.movimientos.forEach(x => { if (x.tipo === 'venta' && x.fecha.length > 12) { const h = +x.fecha.slice(11, 13); o[h] = (o[h] || 0) + 1; } }); const l = Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 3), h12 = h => (h % 12 || 12) + (h < 12 ? ' a. m.' : ' p. m.'); return l.length ? 'Las horas en que más vendes:\n' + lista(l, ([h, c]) => `Desde las ${h12(+h)}: ${veces(c, 'venta', 'ventas')}`) : 'Todavía no hay ventas para saberlo.'; }
  /* Un producto por su nombre: precio, costo, ganancia, cuántos vendí, cuántos quedan */
  const pr = hay(/\b(precio|cuesta|cuestan|vale|valen|a como|costo|margen|gano|deja|vend\w*|quedan?|hay|tengo)\b/) && !/\d/.test(n.replace(/\b20\d\d\b/, '').replace(/\b(el|dia|ultim[oa]s|hace) \d+/g, '')) ? producto(n.replace(/\b(precio|vend\w*|tengo)\b/g, ' ')) : null;
  if (pr) {
    if (hay(/\b(vend\w*)\b/) && hay(/\bcuant/)) { const x = porProducto(en(p)).find(y => y.n === pr.nombre); recuerda(); return x ? `De ${pr.nombre} vendiste ${x.u} ${p.nom}, por ${money(x.t)}.` : `No has vendido ${pr.nombre} ${p.nom}.`; }
    if (hay(/\b(costo|margen|gano|deja|me cuesta)\b/)) return pr.costo ? `${pr.nombre}: te cuesta ${money(pr.costo)} y lo vendes en ${money(pr.precio)}. Ganas ${money(pr.precio - pr.costo)} por unidad (${pct((pr.precio - pr.costo) / pr.precio)} del precio).` : `${pr.nombre} se vende en ${money(pr.precio)}, pero no tiene costo puesto. Agrégalo en Inventario y te digo cuánto ganas.`;
    if (hay(/\b(precio|cuesta|cuestan|vale|valen|a como)\b/)) return `${pr.nombre} cuesta ${money(pr.precio)}.` + (pr.stock != null ? (pr.stock > 0 ? ` Quedan ${pr.stock}.` : ' Está agotado.') : '');
    if (hay(/\b(quedan?|hay|tengo)\b/)) return pr.stock == null ? `${pr.nombre} no lleva cantidad en el inventario.` : pr.stock > 0 ? `De ${pr.nombre} quedan ${pr.stock}.` : `${pr.nombre} está agotado.`;
  }
  /* Metas de ahorro (finanzas personales) */
  if (hay(/\b(ahorrado|ahorros|metas?)\b/) && hay(/\bcuant|\bcomo va/) && (S.metas || []).length) return `Llevas ahorrado ${money(totalAhorrado())}:\n` + lista(S.metas, x => `${x.nombre}: ${money(+x.ahorrado || 0)} de ${money(+x.objetivo || 0)}`);
  /* Ventas, gastos, ganancia o resumen en una fecha que no sea hoy, ayer, esta semana, este mes o este año */
  const metrica = hay(/\b(voy a|vamos a|vas a|preparo|preparar|manana|proxim\w*|dia)\b/) && !/\b(el|del) dia \d|\bdia \d/.test(n) ? '' : hay(/\b(gan(e|amos|ado|ancia|ancias)|me quedo|balance|utilidad)\b/) ? 'g' : hay(/\bgast/) ? 'e' : hay(/\b(vend\w*|ventas?)\b/) ? 'v' : hay(/\b(resumen|reporte|como (me|nos) fue|informe)\b/) ? 'r' : '';
  if (metrica && hay(/\bcuant|\bresumen|\breporte|\bcomo|\binforme|\bque|\bganancia|\bventas|\bgastos|\bbalance/) && !hay(/\bmas vendid|\bmas se vend|\bque se vend|\bque vend\w* mas/)) {
    recuerda(); if (!P || (!P.nuevo && !sigue)) return null; const x = T(), g = x.ventas - x.gastos; if (!x.nVentas && !x.nGastos) return `No hay ventas ni gastos registrados ${p.nom}.`;
    if (metrica === 'v') return `Vendiste ${money(x.ventas)} ${p.nom} (${veces(x.nVentas, 'venta', 'ventas')}, ${veces(x.unid, 'unidad', 'unidades')}).${x.porCobrar ? ` Además hay ${money(x.porCobrar)} por cobrar.` : ''}`;
    if (metrica === 'e') return `Gastaste ${money(x.gastos)} ${p.nom} (${veces(x.nGastos, 'gasto', 'gastos')})${x.porPagar ? ` y quedan ${money(x.porPagar)} por pagar` : ''}.`;
    const top = porProducto(en(p)).sort((a, b) => b.u - a.u).slice(0, 3); return `${g >= 0 ? 'Ganaste' : 'Perdiste'} ${money(Math.abs(g))} ${p.nom}: cobraste ${money(x.ventas)} y gastaste ${money(x.gastos)}.` + (x.porCobrar ? `\n• Por cobrar: ${money(x.porCobrar)}.` : '') + (metrica === 'r' ? `\n• Ventas: ${x.nVentas}.` + (top.length ? '\n• Lo más vendido: ' + top.map(y => `${y.n} (${y.u})`).join(', ') + '.' : '') : '');
  }
  if (P && P.nuevo && hay(/\bmas (vendid|se vend)|\bque se vend\w* mas|\bque vend\w* mas/)) { const l = porProducto(en(p)).sort((a, b) => b.u - a.u).slice(0, 5); return l.length ? `Lo que más se vendió ${p.nom}:\n` + l.map((x, i) => `${i + 1}. ${x.n}: ${x.u}`).join('\n') : `No hay ventas ${p.nom}.`; }
  return null;
}

/* ---------- Órdenes sin IA: «vendí 2 gorras y una cartera a Ana por transferencia», «llegaron 20 camisetas» ---------- */
function leer(t) {
  const n = limpiar(t).replace(/\bmedia docena\b/g, '6').replace(/\b(?:una )?docena\b/g, '12').replace(/\bdos docenas\b/g, '24').replace(/\bun par\b/g, '2');
  const inv = /\b(inventario|stock|hice|hicimos|prepar\w*|produj\w*|llegaron|llego|entraron|recibi)\b/.test(n), vende = /\b(vend\w*|vende|venta|agrega\w*|anota\w*|pon|ponme|despacha\w*|fiad\w*|fiao|fia|cobra\w*|dame|apunta\w*|registra\w*|llevo|compro)\b/.test(n);
  if (/\b(gast\w*|pague|compre|pago de)\b/.test(n) || /[¿?]/.test(t) || (PREGUNTA.test(t) && !ORDEN.test(n))) return null;
  if (/^(?:quita|quitale|borra|elimina|resta|saca|cancela|devolvi\w*|se danaron|se perdieron|perdi|bota)\b/.test(n)) return { falta: 'No anoté nada. Para quitar unidades entra a Inventario y toca − en el producto. Para borrar una venta o un gasto, entra a Balance y toca el zafacón.' };
  const cuando = periodo(n); if (cuando && cuando.a !== hoy() && /\d|\bvend|\bfiad/.test(n)) return { falta: 'No anoté nada, porque aquí solo registro ventas con la fecha de hoy. Para otra fecha: en Vender agrega los productos, abre «Otro monto, descuento o fecha», elige el día y cobra.' };
  /* Persona conocida, o el nombre con mayúscula después de «a», «para»… */
  const quien = inv ? null : botPersonas(t).find(h => h.tipo === 'venta'), cli = inv ? '' : quien ? quien.c.n : botCliente(t);
  let x = ' ' + n + ' '; if (cli) limpiar(cli).split(' ').forEach(w => { x = x.replace(' ' + w + ' ', ' | '); });
  x = x.replace(/\b(por transferencia|transferencia|con tarjeta|tarjeta|en efectivo|efectivo|ya pago|ya me pago|pagad[oa]s?|pago|sin nombre|sin cliente|fiad[oa]s?|fiao|a credito|me paga despues|al inventario|en inventario|inventario|stock|hoy|ayer|para|por favor|porfa|a nombre de)\b/g, ' | ');
  const pal = x.split(/\s+/).filter(Boolean), items = [], no = []; let c = 0, buf = [];
  const cierra = () => {
    const w = buf.filter(y => !/^(de|del|la|el|los|las|y|con|a|unidades?|e)$/.test(y)); buf = []; if (!c) return; const k = c; c = 0; if (!w.length) return;
    let p = null; for (let l = w.length; l && !p; l--) p = producto(w.slice(0, l).join(' ')) || botProducto(w.slice(0, l).join(' ')); if (p) items.push({ id: p.id, cant: k }); else no.push(w.join(' '));
  };
  for (const w of pal) { const num = /^\d+$/.test(w) ? +w : BOT_NP[w] || 0; if (w === '|') cierra(); else if (num && w !== 'cien') { if (c && !buf.length) c += num; else { cierra(); c = num; } } else if (c) buf.push(w); }
  cierra();
  /* «vendí la gorra a Ana»: sin número es una */
  if (!items.length && !no.length && /\b(vendi|vendimos|vende)\b/.test(n) && !/\d/.test(n)) { const p = producto(n.replace(/\bvend\w*\b/, ' ')); if (p) items.push({ id: p.id, cant: 1 }); }
  if (!items.length && !(no.length && (vende || inv))) return null;
  if (no.length) { const cerca = no.map(q => S.productos.filter(p => limpiar(p.nombre).split(' ').some(w => w.length > 3 && q.split(' ').some(z => z.length > 3 && z.slice(0, 4) === w.slice(0, 4)))).map(p => p.nombre)).flat().slice(0, 3); return { falta: `No encontré «${no.join('», «')}» en tu inventario, así que no anoté nada.` + (cerca.length ? ' ¿Será ' + cerca.join(' o ') + '?' : ' Revisa el nombre o créalo en Inventario.') }; }
  return { accion: { tipo: inv ? 'inventario' : 'venta', items, cliente: cli, fiado: /\b(fiad\w*|fiao|credito|paga despues|queda debiendo)\b/.test(n), metodo: /transfer/.test(n) ? 'Transferencia' : /tarjeta/.test(n) ? 'Tarjeta' : 'Efectivo' } };
}
/* «recuerda que las grandes son de harina» se guarda igual sin IA */
function aprender(t) { const m = String(t).trim().match(/^(?:recuerda|aprende|acu[eé]rdate|memoriza)(?: de)? que\s+(.{4,160})$/i); return m ? { tipo: 'aprender', regla: m[1].replace(/[.\s]+$/, '') } : null; }

/* La respuesta de una pregunta, o null para que siga la IA. No toca las órdenes («vendí 2 gorras ayer») */
const PREGUNTA = /[¿?]|^\s*(?:(?:oye|bot|bod|y|ok|bueno|mira|dime|por favor|hola)\s+)*(?:cu[aá]nt|qui[eé]n|qu[eé]\b|c[oó]mo|cu[aá]l|d[oó]nde|cu[aá]ndo|compara|resumen|reporte|ventas|gastos|ganancia|mejor|precio|a c[oó]mo|a cu[aá]nto|vend[ií] (?:mas|más|menos)|voy (?:mejor|peor)|si me cuesta|productos?|clientes?|fiados|deudas|agotad|[uú]ltim|promedio|valor)/i;
const ORDEN = /^(?:(?:oye|bot|bod|ok|mira)\s+)*(?:vendi|vende|vendele|anota|agrega|registra|apunta|gaste|pague|compre|fiad[oa]|fiale|pon|ponme|llegaron|hice|recuerda|aprende|abre|ve a|llevame)\b/;
function contesta(t) {
  const n = limpiar(t), l = puntos(t);
  if (l[0] && l[0].s > 1) return decir(l[0].i); if (ORDEN.test(n) && !/[¿?]/.test(t) && !/^vendi (mas|menos)\b/.test(n)) return null;
  if (EXPLICA.test(n) || /\bque hago\b|\bconsejos?\b/.test(n)) { const g = guia(t); if (g) return g; }
  if (!PREGUNTA.test(t)) return null; const d = datos(t); return d ? { texto: d, opciones: [] } : null;
}

return { contesta, guia, datos, leer, aprender, parecidas, puntos, explica: t => EXPLICA.test(limpiar(t)), GUIA };
})();
