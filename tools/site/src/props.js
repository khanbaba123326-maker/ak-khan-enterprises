// Drones that really turn their propellers: where every propeller sits on the picture (middle, half width, half height, which way round). Their picture in img/k/<name>-0.webp comes without blades.
const ALL = { 'dji-mavic-4-pro': { r: 2.198, p: [[0.2294, 0.1856, 0.2511, 0.2027, 1], [0.7683, 0.1856, 0.2511, 0.2027, -1], [0.1267, 0.6606, 0.2611, 0.2271, -1], [0.8717, 0.6606, 0.2611, 0.2271, 1]] } };
export const props = s => ALL[s] || null;
