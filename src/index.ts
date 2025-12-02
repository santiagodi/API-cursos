import express, { Express, Request, Response } from "express";

const app: Express = express();
const PORT = 3000;

export enum Level {
    BASICO = "basico",
    INTERMEDIO = "intermedio",
    AVANZADO = "avanzado",
}

export interface Course {
    id: number;
    title: string;
    description: string;
    durationHours: number;
    level: Level;
}

let courses: Course[] = [
    {
        id: 1,
        title: "TypeScript Basico",
        description: "Introducción a TS",
        durationHours: 10,
        level: Level.BASICO,
    },
    {
        id: 2,
        title: "Node Intermedio",
        description: "Express, routers y middlewares",
        durationHours: 12,
        level: Level.INTERMEDIO,
    },
];

app.use(express.json());

app.get("/courses", (req: Request, res: Response) => {
    const { id, title, description, durationHours, level } = req.query;

    const filtered = courses.filter((c) => {
        const f1 = id === undefined || c.id === Number(id);
        const f2 = title === undefined || c.title.toLowerCase().includes(String(title).toLowerCase());
        const f3 = description === undefined || c.description.toLowerCase().includes(String(description).toLowerCase());
        const f4 = durationHours === undefined || c.durationHours === Number(durationHours);
        const f5 = level === undefined || c.level === level;

        return f1 && f2 && f3 && f4 && f5;
    });

    res.status(200).json(filtered);
});

app.get("/courses/:id", (req: Request, res: Response) => {
    const id = Number(req.params.id);

    const course = courses.find((c) => c.id === id);
    if (!course) return res.status(404).json({ message: "Curso no existe" });

    res.status(200).json(course);
});

function validateCourse(body: any) {
    if (typeof body.title !== "string") return "title debe ser string";
    if (typeof body.description !== "string") return "description debe ser string";
    if (typeof body.durationHours !== "number") return "durationHours debe ser number";
    if (!Object.values(Level).includes(body.level)) return "level invalido";

    return null;
}

app.post("/courses", (req: Request, res: Response) => {
    const error = validateCourse(req.body);
    if (error) return res.status(400).json({ message: error });

    const course: Course = {
        id: courses.length + 1,
        ...req.body,
    };

    courses.push(course);
    res.status(201).json(course);
});

app.put("/courses/:id", (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const error = validateCourse(req.body);

    if (error) return res.status(400).json({ message: error });

    const index = courses.findIndex((c) => c.id === id);
    if (index === -1) return res.status(404).json({ message: "Curso no existe" });

    const updated: Course = { id, ...req.body };
    courses[index] = updated;

    res.status(200).json(updated);
});

app.patch("/courses/:id", (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const index = courses.findIndex((c) => c.id === id);

    if (index === -1) return res.status(404).json({ message: "Curso no existe" });

    const updated = { ...courses[index], ...req.body };
    courses[index] = updated;

    res.status(200).json(updated);
});

app.delete("/courses/:id", (req: Request, res: Response) => {
    const id = Number(req.params.id);
    courses = courses.filter((c) => c.id !== id);

    res.status(204).send();
});

app.listen(PORT, () =>
    console.log(`Servidor corriendo en http://localhost:${PORT}`)
);
