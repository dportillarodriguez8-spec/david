-- La zona de salida (garajes y mercado) y los aparcamientos de la policía: lo que se puede usar en cada sitio.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage.Compartido.Config)
local Ciudad = require(ReplicatedStorage.Compartido.Ciudad)
local Sesion = require(script.Parent.Sesion)
local Vehiculos = require(script.Parent.Vehiculos)
local Partida = require(script.Parent.Partida)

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

function Zona.garaje(s: any, id: string, pos: Vector3)
	local c = Config.busca(id)
	if s.bando == "policia" then return Sesion.nota(s, "Las patrullas están en la comisaría y en la frontera", "info") end
	-- Sin comprar todavía: se enseña en la tienda, con su precio
	if not (s.d.coches[id] or (c.pase and s.pases[c.pase])) then return Sesion.avisa(s, "abre", "tienda", "vehiculos") end
	s.d.coche = id
	s.sucio = true
	Vehiculos.llama(s, CFrame.new(pos.X, 1, 374))
end

function Zona.puesto(s: any, que: string)
	if s.bando == "policia" and que ~= "taller" then return Sesion.nota(s, "Aquí no hay nada que ver, agente", "info") end
	if que == "taller" then
		Sesion.avisa(s, "abre", "tienda", "herramientas")
	elseif que == "papeles" or que == "bomba" then
		Partida.compraExtra(s, que)
	else
		Partida.compra(s, que, 1)
	end
end

function Zona.empieza()
	for _, g in Ciudad.GARAJES do
		punto(g.pos + Vector3.new(0, 3, -19), "Sacar coche", Config.busca(g.id).nombre, 11, function(s) Zona.garaje(s, g.id, g.pos) end)
	end
	local SERVICIOS = { papeles = { "Comprar", "Papeles falsos" }, bomba = { "Comprar", "Bomba de confeti" }, taller = { "Mejorar herramientas", "Taller" } } :: any
	for _, p in Ciudad.PUESTOS do
		local x = SERVICIOS[p.que]
		punto(p.pos + Vector3.new(0, 3, -4), if x then x[1] else "Comprar uno", if x then x[2] else Config.busca(p.que).nombre, 9, function(s) Zona.puesto(s, p.que) end)
	end
	for _, p in Ciudad.PATRULLAS do
		punto(p + Vector3.new(0, 3, 0), "Sacar patrulla", "Aparcamiento de la Brigada", 14, function(s)
			if s.bando ~= "policia" then return Sesion.nota(s, "Esas patrullas son de la Brigada", "mal") end
			Vehiculos.llama(s)
		end)
	end
end
return Zona
