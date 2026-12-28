-- Guardado del jugador. Un solo servidor es dueño de los datos a la vez (candado), así no se duplican ni se pierden.
local DataStoreService = game:GetService("DataStoreService")
local RunService = game:GetService("RunService")
local Players = game:GetService("Players")
local Config = require(game:GetService("ReplicatedStorage").Compartido.Config)

local Datos = {}
local CADUCA = 180 -- segundos sin renovar para dar por muerto el candado de otro servidor
local INTENTOS = 6
local yo = game.JobId ~= "" and game.JobId or "studio"

local almacen: any = nil
pcall(function() almacen = DataStoreService:GetDataStore("Jugadores_v1") end)

local activos: { [Player]: any } = {}
local soloMemoria: { [Player]: boolean } = {}
local guardando: { [Player]: boolean } = {}

local function plantilla()
	return {
		monedas = Config.MonedasIniciales, fichas = 0, xp = 0, nivel = 1,
		clase = nil :: string?, clases = {} :: { [string]: boolean },
		mochila = 0, zapas = 0, herr = {} :: { [string]: number }, patin = nil :: string?, patines = {} :: { [string]: boolean },
		racha = 0, ultimoDia = 0, misiones = { dia = 0, lista = {} :: { any } },
		coches = {} :: { [string]: boolean }, coche = nil :: string?, cochePoli = "patrulla", tuneo = {} :: { [string]: string }, piezas = {} :: { [string]: boolean }, armas = { pistola = 1 } :: { [string]: number }, arma = "pistola", bombas = 0, papeles = 3, dobleHasta = 0, recibos = {} :: { string }, packs = {} :: { [string]: boolean },
		ventas = 0, arrestos = 0, tutorial = false,
	}
end
local function completa(d: any)
	for k, v in plantilla() :: any do
		if d[k] == nil then d[k] = v end
	end
	-- El utilitario es de todos: sin coche, la carretera se hace eterna
	d.coches.utilitario = true
	d.coche = d.coche or "utilitario"
	return d
end
local function clave(j: Player) return "J_" .. j.UserId end

function Datos.de(j: Player): any
	return activos[j]
end

-- Devuelve los datos, o nil y el motivo si no se han podido cargar.
function Datos.carga(j: Player): (any, string?)
	for intento = 1, INTENTOS do
		local ocupado, leido = false, nil :: any
		local ok, err = pcall(function()
			if not almacen then error("sin almacén") end
			almacen:UpdateAsync(clave(j), function(v)
				v = v or {}
				local c = v.candado
				if c and c.quien ~= yo and os.time() - c.cuando < CADUCA then
					ocupado = true
					return nil
				end
				ocupado = false
				v.candado = { quien = yo, cuando = os.time() }
				v.datos = completa(v.datos or {})
				leido = v.datos
				return v
			end)
		end)
		if not j.Parent then return nil, "se ha ido" end
		if ok and not ocupado and leido then
			activos[j] = leido
			return leido, nil
		end
		if not ok and RunService:IsStudio() then
			-- En Studio sin acceso a los datos se puede probar igual, pero no se guarda nada.
			warn("Partida de prueba sin guardado: " .. tostring(err))
			soloMemoria[j] = true
			activos[j] = plantilla()
			return activos[j], nil
		end
		task.wait(if ocupado then 5 else 2 ^ math.min(intento, 4))
	end
	return nil, "No hemos podido cargar tu partida. Vuelve a entrar en un momento."
end

function Datos.guarda(j: Player, suelta: boolean?): boolean
	local d = activos[j]
	if not d then return false end
	if soloMemoria[j] then
		if suelta then activos[j], soloMemoria[j] = nil, nil end
		return true
	end
	while guardando[j] do task.wait(0.1) end
	if not activos[j] then return false end
	guardando[j] = true
	local bien = false
	for intento = 1, 4 do
		local perdido = false
		local ok, err = pcall(function()
			almacen:UpdateAsync(clave(j), function(v)
				v = v or {}
				if v.candado and v.candado.quien ~= yo then
					perdido = true
					return nil
				end
				perdido = false
				v.datos = d
				v.candado = if suelta then nil else { quien = yo, cuando = os.time() }
				return v
			end)
		end)
		if ok then
			bien = not perdido
			if perdido and not suelta then task.spawn(function() j:Kick("Tu partida se ha abierto en otro servidor.") end) end
			break
		end
		warn("No se ha guardado a " .. j.Name .. ": " .. tostring(err))
		task.wait(intento)
	end
	guardando[j] = nil
	if suelta then activos[j] = nil end
	return bien
end

function Datos.empieza()
	task.spawn(function()
		while true do
			task.wait(60)
			for j in table.clone(activos) do
				task.spawn(Datos.guarda, j)
			end
		end
	end)
	game:BindToClose(function()
		local quedan = 0
		for _, j in Players:GetPlayers() do
			if activos[j] then
				quedan += 1
				task.spawn(function()
					Datos.guarda(j, true)
					quedan -= 1
				end)
			end
		end
		local t = os.clock()
		while quedan > 0 and os.clock() - t < 25 do task.wait(0.1) end
	end)
end

return Datos
