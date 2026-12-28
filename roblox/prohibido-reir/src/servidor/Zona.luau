-- La zona de salida (garajes y mercado) y los aparcamientos de la policía: lo que se puede usar en cada sitio.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage.Compartido.Config)
local Ciudad = require(ReplicatedStorage.Compartido.Ciudad)
local Sesion = require(script.Parent.Sesion)
local Vehiculos = require(script.Parent.Vehiculos)
local Partida = require(script.Parent.Partida)
local gira = Ciudad.gira

local Zona = {}
local function punto(pos: Vector3, texto: string, objeto: string, dist: number, f: (any) -> ())
	local p = Instance.new("Part")
	p.Name, p.Size, p.Anchored, p.Transparency, p.CanCollide, p.CanQuery = "Punto", Vector3.new(1, 1, 1), true, 1, false, false
	p.Position = pos
	p.Parent = workspace
	local pp = Instance.new("ProximityPrompt")
	pp.ActionText, pp.ObjectText, pp.MaxActivationDistance, pp.RequiresLineOfSight = texto, objeto, dist, false
	pp.Parent = p
	pp.Triggered:Connect(function(j)
		local s = Sesion.de(j)
		if s and s.bando then f(s) end
	end)
end

function Zona.garaje(s: any, id: string, x: number)
	local c = Config.busca(id)
	if s.bando == "policia" then return Sesion.nota(s, "Las patrullas están en la comisaría y en la frontera", "info") end
	-- Sin comprar todavía: se enseña en la tienda, con su precio
	if not (s.d.coches[id] or (c.pase and s.pases[c.pase])) then return Sesion.avisa(s, "abre", "tienda", "vehiculos") end
	s.d.coche = id
	s.sucio = true
	Vehiculos.llama(s, Ciudad.SALIDA * CFrame.new(x, 1, 374))
end

function Zona.puesto(s: any, que: string)
	if s.bando == "policia" and que ~= "taller" and que ~= "armas" then return Sesion.nota(s, "Aquí no hay nada que ver, agente", "info") end
	if que == "taller" then
		Sesion.avisa(s, "abre", "tienda", "herramientas")
	elseif que == "armas" then
		Sesion.avisa(s, "abre", "tienda", "armas")
	elseif que == "papeles" or que == "bomba" then
		Partida.compraExtra(s, que)
	else
		Partida.compra(s, que, 1)
	end
end

-- Pieza de tuneo: comprarla y ponerla, o quitarla si ya estaba puesta. Solo dentro del taller.
function Zona.tunea(s: any, id: any)
	local x = Config.busca(id)
	local r = Sesion.raiz(s)
	if not x or not x.parte or not r or (r.Position - Ciudad.TUNEO).Magnitude > 45 then return end
	if s.d.tuneo[x.parte] == id then
		s.d.tuneo[x.parte] = nil
	else
		if x.pase then
			if not s.pases[x.pase] then return Sesion.avisa(s, "abre", "tienda", "robux") end
		elseif not s.d.piezas[id] then
			if s.d.monedas < x.coste then return Sesion.nota(s, "No te llega el dinero", "mal") end
			s.d.monedas -= x.coste
			s.d.piezas[id] = true
			Sesion.avisa(s, "mejorado", id)
		end
		s.d.tuneo[x.parte] = id
	end
	s.sucio = true
	Vehiculos.repinta(s)
end

function Zona.empieza()
	for _, x in { -22, 0, 22 } do
		punto(Ciudad.TUNEO + Vector3.new(x, 3, 0), "Tunear coche", "Taller de tuneo", 13, function(s) Sesion.avisa(s, "abre", "tuneo") end)
	end
	for _, g in Ciudad.GARAJES do
		punto(g.pos + gira(Vector3.new(0, 3, -19)), "Sacar coche", Config.busca(g.id).nombre, 11, function(s) Zona.garaje(s, g.id, g.x) end)
	end
	local SERVICIOS = { papeles = { "Comprar", "Papeles falsos" }, bomba = { "Comprar", "Bomba de confeti" }, taller = { "Mejorar herramientas", "Taller" }, armas = { "Ver armas", "Armería" } } :: any
	for _, p in Ciudad.PUESTOS do
		local x = SERVICIOS[p.que]
		punto(p.pos + gira(Vector3.new(0, 3, -4)), if x then x[1] else "Comprar uno", if x then x[2] else Config.busca(p.que).nombre, 9, function(s) Zona.puesto(s, p.que) end)
	end
	punto(Ciudad.COMISARIA + Vector3.new(0, 3, -11), "Ver armas", "Armería de la Brigada", 11, function(s) Sesion.avisa(s, "abre", "tienda", "armas") end)
	punto(Ciudad.PUESTO_FRONTERA + Vector3.new(26, 3, -6), "Ver armas", "Armería de la frontera", 11, function(s)
		if s.bando ~= "policia" then return Sesion.nota(s, "Esas armas son de la Brigada", "mal") end
		Sesion.avisa(s, "abre", "tienda", "armas")
	end)
	-- Con todo vendido y guardado, la vuelta a casa no tiene misterio: te llevan
	for k = 1, 2 do
		punto(Ciudad.GUARIDAS[k] + Vector3.new(0, 3, 0), "Volver al pueblo", "Taxi discreto", 14, function(s)
			if s.bando ~= "contrabando" then return Sesion.nota(s, "Aquí solo hay lavadoras, agente", "info") end
			if s.alerta >= 1 then return Sesion.nota(s, "Con la policía detrás no te lleva nadie", "mal") end
			if Sesion.cuenta(s) > 0 then return Sesion.nota(s, "Antes vende lo que llevas", "mal") end
			Vehiculos.quita(s)
			s.lado = nil
			Sesion.mueve(s, CFrame.new(Ciudad.INICIO_CONTRABANDO + Vector3.new(0, 4, 0)) * CFrame.Angles(0, -math.pi / 2, 0))
		end)
	end
	for _, p in Ciudad.PATRULLAS do
		punto(p + Vector3.new(0, 3, 0), "Sacar patrulla", "Aparcamiento de la Brigada", 14, function(s)
			if s.bando ~= "policia" then return Sesion.nota(s, "Esas patrullas son de la Brigada", "mal") end
			Vehiculos.llama(s)
		end)
	end
end
return Zona
