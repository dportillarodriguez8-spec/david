-- El accesorio de cada clase. Lo usan el personaje (servidor) y los retratos de los menús (cliente).
local Sombreros = {}
type Pon = (CFrame, Vector3, Color3, Enum.PartType?, Enum.Material?) -> any
local CIL, BOLA = Enum.PartType.Cylinder, Enum.PartType.Ball
local NEON, METAL = Enum.Material.Neon, Enum.Material.Metal
local v3, rgb = Vector3.new, Color3.fromRGB
local function cil(x: number, y: number, z: number): CFrame
	return CFrame.new(x, y, z) * CFrame.Angles(0, 0, math.pi / 2)
end

-- Un accesorio distinto para cada clase, medido desde el centro de la cabeza.
local SOMBREROS: { [string]: (Pon, Color3) -> () } = {
	corredor = function(pon, k) -- cinta con lazo
		pon(cil(0, 0.35, 0), v3(0.28, 1.36, 1.36), k, CIL)
		pon(CFrame.new(0, 0.3, 0.85) * CFrame.Angles(0.5, 0, 0), v3(0.2, 0.7, 0.08), k)
	end,
	mudancera = function(pon, k) -- gorra
		pon(cil(0, 0.6, 0), v3(0.45, 1.3, 1.3), k, CIL)
		pon(CFrame.new(0, 0.42, -0.8), v3(1.1, 0.12, 0.8), k)
	end,
	acrobata = function(pon, k) -- antifaz y pluma
		pon(CFrame.new(0, 0.12, -0.6), v3(1.1, 0.32, 0.12), k)
		pon(CFrame.new(0.4, 0.9, 0) * CFrame.Angles(0, 0, -0.4), v3(0.14, 1, 0.3), rgb(255, 209, 102))
	end,
	charlatan = function(pon, k) -- canotier
		pon(cil(0, 0.55, 0), v3(0.12, 2, 2), rgb(245, 225, 170), CIL)
		pon(cil(0, 0.78, 0), v3(0.45, 1.25, 1.25), rgb(245, 225, 170), CIL)
		pon(cil(0, 0.68, 0), v3(0.18, 1.3, 1.3), k, CIL)
	end,
	inventora = function(pon, k) -- gafas de taller
		pon(CFrame.new(0, 0.42, -0.55), v3(1.25, 0.14, 0.2), rgb(90, 70, 55))
		for _, x in { -0.3, 0.3 } do
			pon(CFrame.new(x, 0.42, -0.62) * CFrame.Angles(0, math.pi / 2, 0), v3(0.2, 0.5, 0.5), rgb(200, 150, 70), CIL, METAL)
			pon(CFrame.new(x, 0.42, -0.72) * CFrame.Angles(0, math.pi / 2, 0), v3(0.06, 0.36, 0.36), k, CIL, NEON)
		end
	end,
	humorista = function(pon, k) -- gorro de cascabeles
		for i, x in { -0.55, 0, 0.55 } do
			pon(CFrame.new(x * 0.7, 0.85, 0) * CFrame.Angles(0, 0, -x), v3(0.45, 0.8, 0.5), if i == 2 then k else rgb(110, 90, 230))
			pon(CFrame.new(x * 1.3, 1.25, 0), v3(0.3, 0.3, 0.3), rgb(255, 215, 80), BOLA)
		end
	end,
	ilusionista = function(pon, k) -- chistera
		pon(cil(0, 0.55, 0), v3(0.12, 1.9, 1.9), rgb(35, 30, 50), CIL)
		pon(cil(0, 1.1, 0), v3(1.1, 1.2, 1.2), rgb(35, 30, 50), CIL)
		pon(cil(0, 0.75, 0), v3(0.22, 1.25, 1.25), k, CIL)
	end,
	magnate = function(pon, k) -- bombín y monóculo
		pon(CFrame.new(0, 0.6, 0), v3(1.35, 1.35, 1.35), rgb(40, 60, 45), BOLA)
		pon(cil(0, 0.6, 0), v3(0.12, 1.9, 1.9), rgb(40, 60, 45), CIL)
		pon(CFrame.new(0.26, 0.1, -0.62) * CFrame.Angles(0, math.pi / 2, 0), v3(0.06, 0.42, 0.42), rgb(255, 210, 80), CIL, METAL)
	end,
	imantada = function(pon, k) -- imán en herradura
		pon(CFrame.new(0, 0.85, 0), v3(1.1, 0.35, 0.4), k)
		for _, x in { -0.4, 0.4 } do
			pon(CFrame.new(x, 1.2, 0), v3(0.32, 0.5, 0.4), k)
			pon(CFrame.new(x, 1.55, 0), v3(0.32, 0.25, 0.4), rgb(235, 238, 245), nil, NEON)
		end
	end,
	relojera = function(pon, k) -- reloj en la frente
		pon(cil(0, 0.6, 0), v3(0.35, 1.35, 1.35), rgb(90, 60, 40), CIL)
		pon(CFrame.new(0, 0.85, -0.6) * CFrame.Angles(0, math.pi / 2, 0), v3(0.15, 0.9, 0.9), k, CIL, METAL)
		pon(CFrame.new(0, 0.85, -0.7) * CFrame.Angles(0, math.pi / 2, 0), v3(0.06, 0.7, 0.7), rgb(255, 250, 230), CIL)
		pon(CFrame.new(0, 0.95, -0.76), v3(0.06, 0.28, 0.04), rgb(30, 30, 40))
	end,
	sombra = function(pon, k) -- capucha con ojos de luz
		pon(CFrame.new(0, 0.2, 0.12), v3(1.6, 1.6, 1.6), rgb(28, 24, 48), BOLA)
		for _, x in { -0.26, 0.26 } do pon(CFrame.new(x, 0.12, -0.68), v3(0.24, 0.1, 0.06), rgb(150, 120, 255), nil, NEON) end
	end,
	coloso = function(pon, k) -- casco con cuernos
		pon(CFrame.new(0, 0.4, 0), v3(1.5, 1.4, 1.5), k, BOLA, METAL)
		for _, s in { -1, 1 } do pon(CFrame.new(s * 0.85, 0.95, 0) * CFrame.Angles(0, 0, -s * 0.7), v3(0.28, 0.9, 0.28), rgb(255, 240, 215)) end
	end,
}

function Sombreros.pon(id: string, color: Color3, pon: Pon)
	SOMBREROS[id](pon, color)
end
return Sombreros
