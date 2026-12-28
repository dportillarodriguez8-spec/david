-- Prohibido Reír: arranque del servidor.
local Players = game:GetService("Players")
local Teams = game:GetService("Teams")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

for _, e in { { "Contrabandistas", "Persimmon" }, { "Policía", "Bright blue" } } do
	local t = Instance.new("Team")
	t.Name, t.TeamColor, t.AutoAssignable = e[1], BrickColor.new(e[2]), false
	t.Parent = Teams
end
local efectos = Instance.new("Folder")
efectos.Name = "Efectos"
efectos.Parent = workspace

local Red = require(ReplicatedStorage.Compartido.Red)
local Datos = require(script.Datos)
local Sesion = require(script.Sesion)
local Npcs = require(script.Npcs)
local Partida = require(script.Partida)
local Habilidades = require(script.Habilidades)
local Herramientas = require(script.Herramientas)
local Tienda = require(script.Tienda)
local Vehiculos = require(script.Vehiculos)
local Frontera = require(script.Frontera)
local Zona = require(script.Zona)
local Armas = require(script.Armas)
local Peligro = require(script.Peligro)

task.spawn(require(script.Terreno))

local entrando: { [Player]: boolean } = {}
local function entra(j: Player)
	if entrando[j] then return end
	entrando[j] = true
	local ls = Instance.new("Folder")
	ls.Name = "leaderstats"
	for _, n in { "Nivel", "Monedas" } do
		local v = Instance.new("IntValue")
		v.Name = n
		v.Parent = ls
	end
	ls.Parent = j
	local d, motivo = Datos.carga(j)
	if not d then
		if j.Parent then j:Kick(motivo) end
		return
	end
	if not j.Parent then
		Datos.guarda(j, true)
		return
	end
	local s = Sesion.nueva(j, d)
	task.spawn(Tienda.pases, s)
end
local function sale(j: Player)
	entrando[j] = nil
	local s = Sesion.de(j)
	-- Irse con la policía encima no salva la mercancía, pero tampoco se pierde el dinero ya guardado.
	if s then
		Vehiculos.quita(s)
		Sesion.fuera(j)
	end
	Datos.guarda(j, true)
end

-- Peticiones del cliente, con freno para que nadie las mande a miles.
local PIDE: { [string]: (any, any, any) -> () } = {
	listo = function(s)
		if s.recarga.listo then return end
		s.recarga.listo = 1
		Sesion.envia(s)
		if not s.d.clase then Tienda.primeraClase(s) else Sesion.avisa(s, "elige") end
		Tienda.hoy(s)
	end,
	bando = function(s, b, puesto) Partida.bando(s, b, puesto) end,
	habilidad = function(s, dir) Habilidades.usa(s, dir) end,
	herramienta = function(s, tecla, dir) Herramientas.usa(s, tecla, dir) end,
	comprar = function(s, id, n) Partida.compra(s, id, n) end,
	tirar = function(s) Tienda.tira(s) end,
	clase = function(s, id) Tienda.eligeClase(s, id) end,
	mejora = function(s, id) Tienda.mejora(s, id) end,
	subir = function(s, id) Tienda.herramienta(s, id) end,
	patin = function(s, id) Tienda.patin(s, id) end,
	extra = function(s, id) Partida.compraExtra(s, id) end,
	coche = function(s, id) Tienda.coche(s, id) end,
	conducir = function(s) Vehiculos.llama(s) end,
	pasar = function(s) Frontera.papeles(s) end,
	tunea = function(s, id) Zona.tunea(s, id) end,
	dispara = function(s, dir) Armas.usa(s, dir) end,
	recargar = function(s) Armas.recarga(s) end,
	mano = function(s, que) Armas.equipa(s, que) end,
	arma = function(s, id) Armas.elige(s, id) end,
	subeArma = function(s, id) Armas.sube(s, id) end,
	montar = function(s) Tienda.monta(s) end,
	cobrar = function(s, id) Tienda.cobra(s, id) end,
}
local cupo: { [Player]: { n: number, t: number } } = {}
Red.Pide.OnServerEvent:Connect(function(j, que, a, b)
	local c = cupo[j] or { n = 0, t = os.clock() }
	cupo[j] = c
	if os.clock() - c.t > 1 then c.n, c.t = 0, os.clock() end
	c.n += 1
	if c.n > 25 or type(que) ~= "string" then return end
	local f = PIDE[que]
	if not f then return end
	local s = Sesion.de(j)
	if not s and que == "listo" then
		-- El cliente puede llegar antes que sus datos
		local t = os.clock()
		while not s and j.Parent and os.clock() - t < 60 do
			task.wait(0.2)
			s = Sesion.de(j)
		end
	end
	if s then f(s, a, b) end
end)

Npcs.empieza()
Partida.empieza()
Frontera.empieza()
Zona.empieza()
Armas.empieza()
table.insert(Partida.pasos, Frontera.paso)
table.insert(Partida.pasos, Peligro.paso)
Peligro.empieza()
Tienda.empieza()
Datos.empieza()
Players.PlayerAdded:Connect(entra)
Players.PlayerRemoving:Connect(function(j)
	cupo[j] = nil
	sale(j)
end)
for _, j in Players:GetPlayers() do task.spawn(entra, j) end
