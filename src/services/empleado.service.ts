import bcrypt from 'bcryptjs';
import EmpleadoModel from '../models/empleado.model';
import { EmpleadoRepository } from '../repositories/empleado.repository';
import jwt from 'jsonwebtoken';

import dotenv from 'dotenv'
dotenv.config()
export default class EmpleadoService {
    private empleadoRepository = new EmpleadoRepository()

    async create(empleado: EmpleadoModel): Promise<string> {
        const all = await this.empleadoRepository.getAll();
        const existFullName = all.find(
            emp => emp.nombre === empleado.nombre && 
            emp.apaterno === empleado.apaterno && 
            emp.amaterno === empleado.amaterno)

        if (existFullName) {
            throw new Error('El empleado ya existe');
        }

        const existUsuario = await this.empleadoRepository.getByUsuario(empleado.usuario);
        if (existUsuario) {
            throw new Error('El usuario ya existe');
        }

        empleado.password = bcrypt.hashSync(empleado.password, 10);
        return this.empleadoRepository.create(empleado);
    }
    async delete (id: string): Promise<void> {
        const empleado = await this.empleadoRepository.delete(id);
    }
    async update (id: string, empleado: EmpleadoModel): Promise<void> {
        if (empleado.password) {
            empleado.password = await bcrypt.hash (empleado.password, 10)

        } await this.empleadoRepository.update(id, empleado);
    }
    async getAll(): Promise<EmpleadoModel[]> {
        return this.empleadoRepository.getAll();
    }
    async login(usuario: string, password: string): Promise<string> {
        const empleado = await this.empleadoRepository.getByUsuario(usuario)
        if (!empleado) {
            throw new Error('Usuario no encontrado');
        }
        const valid = await bcrypt.compare(password, empleado.password);
        if (!valid) {
            throw new Error('Usuario o contraseña incorrectos');
        }
        return jwt.sign
        ({ 
            usuario: empleado.usuario,
            id: empleado.id,
            nombre: empleado.nombre,
        }, 
            process.env.JWT_SECRET!, { 
                expiresIn: '1h' })
    }
}