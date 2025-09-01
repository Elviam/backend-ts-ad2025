import { db } from '../config/firebase';
import  EmpleadoModel  from '../models/empleado.model';

const collection = db.collection('EmpleadosTS');
export class EmpleadoRepository {
    async create(Empleado: EmpleadoModel): Promise<string> {
        const empleadoCreated = await collection.add({...Empleado});
        return empleadoCreated.id;
    }

    async update(id: string, empleado: Partial<EmpleadoModel>): Promise<void> {
        await collection.doc(id).update(empleado);
    }

    async delete(id: string): Promise<void> {
        await collection.doc(id).delete();
    }

    async getAll(): Promise<EmpleadoModel[]> {
        const empleadosDoc = await collection.get();
        return empleadosDoc.docs.map(doc => ({ 
            id: doc.id, 
            ...doc.data() 
        } as EmpleadoModel));
    }

    async getByUsuario(usuario: string): Promise<EmpleadoModel | null> {
        const empleado = await collection.where('usuario', '==', usuario).get();
        if (empleado.empty) {
            return null;
        }
        const empleadoFound = empleado.docs[0];
        return {
            id: empleadoFound.id,
            ...empleadoFound.data()
        } as EmpleadoModel;
    }
}