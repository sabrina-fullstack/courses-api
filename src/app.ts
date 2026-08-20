import "dotenv/config";
import express from "express";
import { neon } from "@neondatabase/serverless";

type Course = {
  course_id: number;
  course_name: string;
  teacher_name: string | null;
};

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("Missing DATABASE_URL in .env");
}

const sql = neon(databaseUrl);

const app = express();
app.use(express.json());

const port = process.env.PORT ?? 3002;

app.get("/", (_req, res) => {
  res.send("Hello Courses");
});

app.get("/courses", async (_req, res) => {
  try {
    const courses = (await sql`SELECT * FROM courses`) as Course[];
    res.json(courses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database error" });
  }
});

app.get("/courses/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const course =
      (await sql`SELECT * FROM courses WHERE course_id = ${id}`) as Course[];
    res.json(course);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database error" });
  }
});

app.post("/courses", async (req, res) => {
  try {
    const { course_name, teacher_name } = req.body;
    const course = (await sql`
      INSERT INTO courses (course_name, teacher_name)
      VALUES (${course_name}, ${teacher_name})
      RETURNING *
    `) as Course[];
    res.json(course);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database error" });
  }
});

app.put("/courses/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { course_name, teacher_name } = req.body;
    const course = (await sql`
      UPDATE courses
      SET course_name = ${course_name}, teacher_name = ${teacher_name}
      WHERE course_id = ${id}
      RETURNING *
    `) as Course[];
    res.json(course);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database error" });
  }
});

app.delete("/courses/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const course = (await sql`
      DELETE FROM courses
      WHERE course_id = ${id}
      RETURNING *
    `) as Course[];
    res.json(course);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database error" });
  }
});

app.listen(port, () => {
  console.log(`http://localhost:${port}`);
});
