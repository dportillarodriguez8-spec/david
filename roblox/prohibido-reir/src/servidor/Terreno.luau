-- Vuelca el relieve al terreno de Roblox, repartido en varios fotogramas.
local Relieve = require(game:GetService("ReplicatedStorage").Compartido.Relieve)
return function()
	local t = workspace.Terrain
	for i, q in Relieve.trozos() do
		local m = (Enum.Material :: any)[q[4]]
		if q[1] == "bola" then
			t:FillBall(q[2], q[3], m)
		elseif q[1] == "pozo" then
			t:FillCylinder(CFrame.new(q[2]), 4, q[3], m)
		else
			t:FillBlock(CFrame.new(q[2]), q[3], m)
		end
		if i % 8 == 0 then task.wait() end
	end
end
