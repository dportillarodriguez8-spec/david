-- Clases, mejoras, patines, misiones, premio diario y packs de Robux.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local MarketplaceService = game:GetService("MarketplaceService")
local Players = game:GetService("Players")
local Config = require(ReplicatedStorage.Compartido.Config)
local Red = require(ReplicatedStorage.Compartido.Red)
local Sesion = require(script.Parent.Sesion)
local Datos = require(script.Parent.Datos)
local Aspecto = require(script.Parent.Aspecto)

local Tienda = {}
local azar = Random.new()

local function anuncia(s: any, c: any)
	if c.calidad == "legendaria" or c.calidad == "mitica" then
		Red.Aviso:FireAllClients("nota", `A {s.j.DisplayName} le ha tocado {c.nombre}, clase {Config.busca(c.calidad).nombre:lower()}`, "bien")
	end
end

-- La primera vez que entras: una clase al azar, y se guarda al momento.
function Tienda.primeraClase(s: any)
	local c = Config.sorteaClase(azar)
	s.d.clase = c.id
	s.d.clases[c.id] = true
	Sesion.avisa(s, "ruleta", c.id, "primera")
	Sesion.guarda(s)
	task.delay(7, anuncia, s, c)
end

function Tienda.tira(s: any)
	if s.d.fichas < Config.FichasTirada then return Sesion.nota(s, `Necesitas {Config.FichasTirada} fichas. Se ganan subiendo de nivel y con misiones`, "mal") end
	if (s.recarga.tira or 0) > os.clock() or Sesion.enCarcel(s) then return end
	s.recarga.tira = os.clock() + 6
	s.d.fichas -= Config.FichasTirada
	local c = Config.sorteaClase(azar)
	local repe = s.d.clases[c.id] == true
	if repe then
		s.d.fichas += Config.FichasRepetida
	else
		s.d.clases[c.id] = true
	end
	Sesion.avisa(s, "ruleta", c.id, if repe then "repetida" else "nueva")
	Sesion.guarda(s)
	task.delay(7, function()
		anuncia(s, c)
		if not repe then Tienda.eligeClase(s, c.id) end
	end)
	s.sucio = true
end

function Tienda.eligeClase(s: any, id: any)
	if type(id) ~= "string" or not s.d.clases[id] or s.d.clase == id then return end
	if s.alerta >= 1 or Sesion.enCarcel(s) then return Sesion.nota(s, "Cambia de clase cuando no te busque nadie", "mal") end
	if Sesion.cuenta(s) > Sesion.hueco(s) - Sesion.mod(s, "mochila") + (Config.busca(id).mods.mochila or 0) then return Sesion.nota(s, "Con esa clase no te cabe lo que llevas", "mal") end
	s.d.clase = id
	s.recarga.F = os.clock() + 5
	Aspecto.viste(s)
	Sesion.velocidad(s)
	s.sucio = true
end

function Tienda.mejora(s: any, id: any)
	local m = type(id) == "string" and (Config.Mejoras :: any)[id]
	if not m then return end
	local n = s.d[id]
	local coste = Config.costeMejora(id, n)
	if n >= m.max then return end
	if s.d.monedas < coste then return Sesion.nota(s, "No te llega el dinero", "mal") end
	s.d.monedas -= coste
	s.d[id] = n + 1
	Sesion.velocidad(s)
	Sesion.avisa(s, "mejorado", id)
	s.sucio = true
end

function Tienda.herramienta(s: any, id: any)
	local h = Config.busca(id)
	if not h or not h.valores then return end
	local n = Sesion.herr(s, id)
	local coste = Config.costeHerramienta(id, n)
	if n >= Config.NivelMaxHerramienta then return end
	if s.d.monedas < coste then return Sesion.nota(s, "No te llega el dinero", "mal") end
	s.d.monedas -= coste
	s.d.herr[id] = n + 1
	if Config.material(n).nombre ~= Config.material(n + 1).nombre then
		Sesion.nota(s, `{h.nombre}: ahora {Config.material(n + 1).nombre}`, "bien")
		Aspecto.viste(s)
	end
	Sesion.avisa(s, "mejorado", id)
	s.sucio = true
end

function Tienda.patin(s: any, id: any)
	local p = Config.busca(id)
	if not p or not p.velocidad then return end
	local mio = s.d.patines[id] or (p.pase and s.pases[p.pase])
	if not mio then
		if p.pase then return end
		if s.d.monedas < p.coste then return Sesion.nota(s, "No te llega el dinero", "mal") end
		s.d.monedas -= p.coste
		s.d.patines[id] = true
		Sesion.avisa(s, "mejorado", id)
	end
	s.d.patin = id
	Aspecto.patin(s)
	Sesion.velocidad(s)
	s.sucio = true
end
function Tienda.monta(s: any)
	if not s.d.patin then return Sesion.nota(s, "Aún no tienes patín. Los hay en la tienda", "info") end
	if Sesion.enCarcel(s) or s.freno > os.clock() or s.caja > os.clock() or not Sesion.raiz(s) then return end
	s.montado = not s.montado
	Aspecto.patin(s)
	Sesion.velocidad(s)
	s.sucio = true
end

function Tienda.coche(s: any, id: any)
	local c = Config.busca(id)
	if not c or not c.maletero then return end
	local poli = c.bando == "policia"
	if poli ~= (s.bando == "policia") then return end
	if id ~= "patrulla" and not (s.d.coches[id] or (c.pase and s.pases[c.pase])) then
		if c.pase then return end
		if s.d.monedas < c.coste then return Sesion.nota(s, "No te llega el dinero", "mal") end
		s.d.monedas -= c.coste
		s.d.coches[id] = true
		Sesion.avisa(s, "mejorado", id)
	end
	if poli then s.d.cochePoli = id else s.d.coche = id end
	s.sucio = true
end

-- Tres misiones al día, las mismas durante todo el día para cada jugador.
function Tienda.hoy(s: any)
	local d = s.d
	local dia = math.floor(os.time() / 86400)
	if d.misiones.dia ~= dia then
		local r = Random.new(dia * 7919 + s.j.UserId % 100000)
		local bolsa = table.clone(Config.Misiones)
		local lista = {}
		for _ = 1, 3 do
			local m = table.remove(bolsa, r:NextInteger(1, #bolsa)) :: any
			table.insert(lista, { id = m.id, meta = m.meta, lleva = 0, cobrada = false })
		end
		d.misiones = { dia = dia, lista = lista }
	end
	if d.ultimoDia ~= dia then
		d.racha = if d.ultimoDia == dia - 1 then d.racha % #Config.Diario + 1 else 1
		d.ultimoDia = dia
		local p = Config.Diario[d.racha]
		d.monedas += p.monedas
		d.fichas += p.fichas
		Sesion.avisa(s, "diario", d.racha, p.monedas, p.fichas)
	end
	s.sucio = true
end
function Tienda.cobra(s: any, id: any)
	for _, m in s.d.misiones.lista do
		if m.id == id and m.lleva >= m.meta and not m.cobrada then
			m.cobrada = true
			s.d.monedas += Config.PremioMision.monedas
			s.d.fichas += Config.PremioMision.fichas
			Sesion.avisa(s, "cobrada", id)
			s.sucio = true
			return
		end
	end
end

-- PACKS ----------------------------------------------------------------------
local function daPase(s: any, pack: any)
	s.pases[pack.clave] = true
	if pack.clave == "inicio" and not s.d.packs.inicio then
		s.d.packs.inicio = true
		s.d.monedas += 3000
		s.d.patines.patinete = true
		s.d.patin = s.d.patin or "patinete"
		Sesion.guarda(s)
	end
	if pack.clave == "arcoiris" and not s.d.packs.arcoiris then
		s.d.packs.arcoiris = true
		s.d.patin = "arcoiris"
	end
	if pack.clave == "disco" and not s.d.packs.disco then
		s.d.packs.disco = true
		s.d.coche = "disco"
	end
	-- Lo que se conduce o se empuña queda elegido al comprarlo
	for _, clave in { "monstruo", "interceptor", "dobles", "bazuca" } do
		if pack.clave == clave and not s.d.packs[clave] then
			s.d.packs[clave] = true
			if clave == "monstruo" then s.d.coche = clave elseif clave == "interceptor" then s.d.cochePoli = clave else s.d.arma, s.d.armas[clave] = clave, 1 end
		end
	end
	if s.j.Character then Aspecto.viste(s) end
	s.sucio = true
end
function Tienda.pases(s: any)
	for _, pack in Config.Packs :: any do
		if pack.tipo == "pase" and pack.id ~= 0 then
			for intento = 1, 3 do
				local ok, tiene = pcall(MarketplaceService.UserOwnsGamePassAsync, MarketplaceService, s.j.UserId, pack.id)
				if ok then
					if tiene then daPase(s, pack) end
					break
				end
				task.wait(intento)
			end
		end
	end
end

local function recibo(info: any): Enum.ProductPurchaseDecision
	local no = Enum.ProductPurchaseDecision.NotProcessedYet
	local j = Players:GetPlayerByUserId(info.PlayerId)
	local s = j and Sesion.de(j)
	if not s then return no end
	local d = s.d
	if not table.find(d.recibos, info.PurchaseId) then
		local pack = nil
		for _, p in Config.Packs :: any do
			if p.tipo == "producto" and p.id == info.ProductId then pack = p end
		end
		if not pack then return no end
		if pack.monedas then d.monedas += pack.monedas end
		if pack.minutos then d.dobleHasta = math.max(d.dobleHasta, os.time()) + pack.minutos * 60 end
		table.insert(d.recibos, info.PurchaseId)
		if #d.recibos > 60 then table.remove(d.recibos, 1) end
		s.sucio = true
		Sesion.nota(s, "Gracias. " .. pack.texto, "bien")
	end
	-- Solo se da por cobrado cuando ya está guardado; si falla, Roblox lo reintenta y no se entrega dos veces.
	return if Datos.guarda(j :: Player) then Enum.ProductPurchaseDecision.PurchaseGranted else no
end

function Tienda.empieza()
	MarketplaceService.ProcessReceipt = recibo
	MarketplaceService.PromptGamePassPurchaseFinished:Connect(function(j, id, comprado)
		local s = Sesion.de(j)
		if not s or not comprado then return end
		for _, pack in Config.Packs :: any do
			if pack.tipo == "pase" and pack.id == id and id ~= 0 then
				daPase(s, pack)
				Sesion.nota(s, pack.nombre .. " ya es tuyo", "bien")
			end
		end
	end)
end
return Tienda
