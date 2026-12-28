-- Herramientas de cada bando (teclas Q y R). Su fuerza depende del nivel comprado.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage.Compartido.Config)
local Ciudad = require(ReplicatedStorage.Compartido.Ciudad)
local Red = require(ReplicatedStorage.Compartido.Red)
local Sesion = require(script.Parent.Sesion)
local Npcs = require(script.Parent.Npcs)
local Aspecto = require(script.Parent.Aspecto)

local Herramientas = {}
-- Tiras de pinchos puestas en el suelo
local tiras: { { p: BasePart, de: any, bando: string, hasta: number } } = {}
Herramientas.charcos = {} :: { { pos: Vector3, radio: number, dura: number, hasta: number, de: any } }

local function frena(o: any, dura: number)
	if o.inmune > os.clock() then return end
	o.freno = os.clock() + dura
	if o.montado then
		o.montado = false
		Aspecto.patin(o)
	end
	Sesion.velocidad(o)
	o.sucio = true
end

local USA: { [string]: (any, BasePart, Vector3, (string) -> number) -> () } = {
	canicas = function(s, r, dir, v)
		local pos = r.Position - dir * 6
		table.insert(Herramientas.charcos, { pos = pos, radio = v("radio"), dura = v("dura"), hasta = os.clock() + 6, de = s })
		Red.Aviso:FireAllClients("canicas", pos - Vector3.new(0, 2.8, 0), v("radio"), Config.material(Sesion.herr(s, "canicas")).color)
	end,
	carton = function(s, _, _, v)
		s.caja = os.clock() + v("dura")
		s.montado = false
		Aspecto.patin(s)
		Aspecto.caja(s, true)
	end,
	red = function(s, r, dir, v)
		-- Al rival mejor alineado con la mirada; si no hay, la red cae al vacío.
		local mejor, npc, nota = nil :: any, nil :: any, 0.9
		local alcance = v("alcance")
		local function mira(pos: Vector3): number
			local d = pos - r.Position
			if d.Magnitude > alcance or not Npcs.seVen(r.Position, pos) then return 0 end
			return dir:Dot((d * Vector3.new(1, 0, 1) + Vector3.new(0, 0, 0.001)).Unit)
		end
		for _, o in Sesion.todas do
			local ro = Sesion.raiz(o)
			if ro and Sesion.sospechoso(o) and o.invisible < os.clock() then
				local n = mira(ro.Position)
				if n > nota then mejor, npc, nota = o, nil, n end
			end
		end
		for _, x in Npcs.lista do
			if x.tipo == 2 then
				local n = mira(x.pos + Vector3.new(0, 3, 0))
				if n > nota then mejor, npc, nota = nil, x, n end
			end
		end
		local fin = r.Position + dir * alcance
		if mejor then
			local ro = Sesion.raiz(mejor)
			if ro then fin = ro.Position end
			frena(mejor, v("dura"))
			Sesion.nota(mejor, "Te ha caído una red encima", "mal")
		elseif npc then
			fin = npc.pos + Vector3.new(0, 3, 0)
			npc.freno = os.clock() + v("dura")
		end
		Red.Aviso:FireAllClients("red", r.Position, fin, mejor ~= nil or npc ~= nil, Config.material(Sesion.herr(s, "red")).color)
	end,
	pinchos = function(s, r, dir)
		-- Dos por persona como mucho: al poner la tercera se recoge la más vieja
		local mias = {}
		for _, x in tiras do
			if x.de == s then table.insert(mias, x) end
		end
		if #mias >= 2 then
			mias[1].p:Destroy()
			table.remove(tiras, table.find(tiras, mias[1]) :: number)
		end
		local suelo = r.Position + dir * 7
		local p = Instance.new("Part")
		p.Name, p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch = "Pinchos", true, false, false, false
		p.Size, p.Color, p.Material = Vector3.new(16, 0.25, 2.2), Color3.fromRGB(46, 48, 62), Enum.Material.Metal
		p.CFrame = CFrame.lookAt(Vector3.new(suelo.X, Ciudad.suelo(suelo) + 0.2, suelo.Z), Vector3.new(suelo.X + dir.X, Ciudad.suelo(suelo) + 0.2, suelo.Z + dir.Z))
		for k = -7, 7 do
			local c = Instance.new("WedgePart")
			c.Anchored, c.CanCollide, c.CanQuery, c.CanTouch = true, false, false, false
			c.Size, c.Color, c.Material = Vector3.new(0.3, 0.9, 0.9), Color3.fromRGB(214, 220, 232), Enum.Material.Metal
			c.CFrame = p.CFrame * CFrame.new(k * 1.05, 0.5, if k % 2 == 0 then 0.5 else -0.5) * CFrame.Angles(0, if k % 2 == 0 then 0 else math.pi, 0)
			c.Parent = p
		end
		p.Parent = workspace:FindFirstChild("Efectos")
		table.insert(tiras, { p = p, de = s, bando = s.bando, hasta = os.clock() + 45 })
	end,
	burbujas = function(s) Sesion.avisa(s, "burbujas", 3) end,
	tartas = function(s, r, dir)
		for _, o in Sesion.todas do
			local ro = Sesion.raiz(o)
			if ro and o.bando and o.bando ~= s.bando and not Sesion.enCarcel(o) and o.inmune < os.clock() then
				local d = ro.Position - r.Position
				if d.Magnitude < 45 and d.Magnitude > 0.1 and dir:Dot(d.Unit) > 0.8 and Npcs.seVen(r.Position, ro.Position) then
					frena(o, 2)
					Sesion.avisa(o, "tarta")
				end
			end
		end
		for _, n in Npcs.lista do
			local d = n.pos - r.Position
			if d.Magnitude < 45 and dir:Dot(d.Unit) > 0.8 and n.tipo == (if s.bando == "policia" then 2 else 1) then
				n.lelo, n.presa = os.clock() + 3, nil
			end
		end
		Red.Aviso:FireAllClients("tartazo", r.Position, dir)
	end,
	paloma = function(s, r)
		local l = {}
		for _, o in Sesion.todas do
			local ro = Sesion.raiz(o)
			if ro and o.bando and o.bando ~= s.bando and o.invisible < os.clock() and (ro.Position - r.Position).Magnitude < 160 then table.insert(l, o.j) end
		end
		Sesion.avisa(s, "paloma", l, 8)
	end,
	escaner = function(s, r, _, v)
		local n = 0
		for _, o in Sesion.todas do
			local ro = Sesion.raiz(o)
			if ro and o.bando == "contrabando" and not Sesion.enCarcel(o) and o.novato < os.clock() and o.invisible < os.clock() and (Sesion.cuenta(o) > 0 or o.enMano > 0) and (ro.Position - r.Position).Magnitude < v("radio") then
				n += 1
				o.marcado = os.clock() + v("dura")
				o.sucio = true
				Sesion.nota(o, "La policía te ha marcado: corre", "mal")
				for _, p in Sesion.todas do
					if p.bando == "policia" then Sesion.avisa(p, "marca", o.j, v("dura")) end
				end
			end
		end
		Red.Aviso:FireAllClients("escaner", r.Position, v("radio"))
		Sesion.nota(s, if n > 0 then n .. (if n == 1 then " sospechoso marcado" else " sospechosos marcados") else "Nadie con mercancía por aquí", "info")
	end,
}

function Herramientas.usa(s: any, tecla: any, dir: any)
	local h: any = nil
	for _, x in Config.Herramientas :: any do
		if x.bando == s.bando and x.tecla ~= nil and x.tecla == tecla then h = x end
	end
	local r = Sesion.raiz(s)
	local t = os.clock()
	if type(tecla) ~= "string" then return end
	for _, x in Config.Exclusivas do
		if x.tecla == tecla and s.pases[x.pase] then h = x end
	end
	if not h or not r or s.quieto > t or not s.bando or Sesion.enCarcel(s) or (s.recarga[tecla] or 0) > t then return end
	local d = if typeof(dir) == "Vector3" and dir == dir and dir.Magnitude < 10 then dir * Vector3.new(1, 0, 1) else r.CFrame.LookVector
	d = if d.Magnitude > 0.01 then d.Unit else Vector3.zAxis
	local nivel = Sesion.herr(s, h.id)
	local function v(cual: string): number return Config.valor(h.id, cual, nivel) end
	local espera = h.recarga or v("recarga")
	s.recarga[tecla] = t + espera
	USA[h.id](s, r, d, v)
	Sesion.velocidad(s)
	Sesion.avisa(s, "recarga", tecla, espera)
end

-- Resbalones: jugadores del otro bando y guardias.
function Herramientas.paso()
	local t = os.clock()
	for k = #Herramientas.charcos, 1, -1 do
		local c = Herramientas.charcos[k]
		if c.hasta < t then
			table.remove(Herramientas.charcos, k)
		else
			for _, o in Sesion.todas do
				local ro = Sesion.raiz(o)
				if ro and o.bando == "policia" and o.freno < t and (ro.Position - c.pos).Magnitude < c.radio then frena(o, c.dura) end
			end
			for _, n in Npcs.lista do
				if n.tipo == 1 and n.rueda < t and ((n.pos - c.pos) * Vector3.new(1, 0, 1)).Magnitude < c.radio then n.rueda = t + c.dura end
			end
		end
	end
	for k = #tiras, 1, -1 do
		local x = tiras[k]
		if x.hasta < t or not x.p.Parent then
			x.p:Destroy()
			table.remove(tiras, k)
		else
			for _, o in Sesion.todas do
				local ch = o.vehiculo and o.vehiculo.PrimaryPart
				if ch and o.bando ~= x.bando and Sesion.enCoche(o) and o.inmune < t and o.pinchado < t then
					local l = x.p.CFrame:PointToObjectSpace(ch.Position)
					if math.abs(l.X) < 11 and math.abs(l.Z) < 8 and math.abs(l.Y) < 6 then
						o.pinchado = t + 8
						Sesion.nota(o, "Pinchazo: el coche derrapa y va lento", "mal")
						Sesion.nota(x.de, `{o.j.DisplayName} ha pinchado con tus pinchos`, "bien")
						Red.Aviso:FireAllClients("pinchazo", ch.Position)
						x.hasta = 0
					end
				end
			end
		end
	end
	for _, s in Sesion.todas do
		if s.caja > 0 and s.caja < t then
			s.caja = 0
			Aspecto.caja(s, false)
			Sesion.velocidad(s)
		end
	end
end
return Herramientas
