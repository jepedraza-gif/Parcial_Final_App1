<?php

namespace App\Controllers;

use App\Models\Categoria;
use App\Models\Producto;
use Exception;

class ProductosController
{
    public function all(array $filtros = []): array
    {
        $consulta = Producto::with('categoria');
        if (isset($filtros['categoria_id']) && $filtros['categoria_id'] !== '') {
            $categoria = filter_var($filtros['categoria_id'], FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
            if ($categoria === false) {
                throw new \InvalidArgumentException('La categoría debe ser un ID positivo');
            }
            $consulta->where('categoria_id', $categoria);
        }
        if (isset($filtros['disponible']) && $filtros['disponible'] !== '') {
            $disponible = filter_var($filtros['disponible'], FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
            if ($disponible === null) {
                throw new \InvalidArgumentException('El filtro de disponibilidad no es válido');
            }
            $consulta->where('disponible', $disponible);
        }
        return $consulta->get()->toArray();
    }

    public function create(array $data): Producto
    {
        if (empty(trim($data['nombre'] ?? ''))) {
            throw new Exception('El nombre no puede estar vacío', 1);
        }

        $existe = Producto::where('nombre', $data['nombre'])->first();
        if ($existe) {
            throw new Exception('Ya existe un producto con ese nombre', 1);
        }

        $categoria = Categoria::find($data['categoria_id']);
        if (!$categoria) {
            throw new Exception('La categoría no existe', 1);
        }

        if ((float)$data['precio'] <= 0) {
            throw new Exception('El precio debe ser mayor a cero', 1);
        }

        $producto = new Producto();
        $producto->nombre = $data['nombre'];
        $producto->descripcion = $data['descripcion'] ?? null;
        $producto->precio = (float)$data['precio'];
        $producto->categoria_id = (int)$data['categoria_id'];
        $producto->disponible = isset($data['disponible']) ? (bool)$data['disponible'] : true;
        $producto->save();

        return $producto;
    }

    public function update(int $id, array $data): Producto
    {
        $producto = Producto::findOrFail($id);

        if (isset($data['nombre'])) {
            if (empty(trim($data['nombre']))) {
                throw new Exception('El nombre no puede estar vacío', 1);
            }
            $duplicado = Producto::where('nombre', $data['nombre'])
                ->where('id', '!=', $id)
                ->first();
            if ($duplicado) {
                throw new Exception('Ya existe un producto con ese nombre', 1);
            }
            $producto->nombre = $data['nombre'];
        }

        if (isset($data['descripcion'])) {
            $producto->descripcion = $data['descripcion'];
        }

        if (isset($data['precio'])) {
            if ((float)$data['precio'] <= 0) {
                throw new Exception('El precio debe ser mayor a cero', 1);
            }
            $producto->precio = (float)$data['precio'];
        }

        if (isset($data['disponible'])) {
            $producto->disponible = (bool)$data['disponible'];
        }

        $producto->save();
        return $producto;
    }

    public function delete(int $id): bool
    {
        $producto = Producto::findOrFail($id);
        return $producto->delete();
    }
}
