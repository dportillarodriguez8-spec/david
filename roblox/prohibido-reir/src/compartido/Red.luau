-- Canales entre servidor y cliente. "Aviso" baja, "Pide" sube y "Npcs" manda posiciones muy seguidas.
local RunService = game:GetService("RunService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Red = {}
local function canal(clase: string, nombre: string): any
	if RunService:IsServer() then
		local r = Instance.new(clase)
		r.Name = nombre
		r.Parent = ReplicatedStorage
		return r
	end
	return ReplicatedStorage:WaitForChild(nombre)
end
Red.Aviso = canal("RemoteEvent", "Aviso") :: RemoteEvent
Red.Pide = canal("RemoteEvent", "Pide") :: RemoteEvent
Red.Npcs = canal("UnreliableRemoteEvent", "Npcs") :: UnreliableRemoteEvent
return Red
