
import express from 'express'
import cors from "cors";


import {PrismaClient} from '@prisma/client'
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
    url: "file:./db/project.db"
})
const prisma = new PrismaClient({adapter})

const app = express()

app.use(express.json())

const allowed = new Set(["http://localhost:3000"]);

app.use(cors({
  origin: (origin, cb) => cb(null, !origin || allowed.has(origin)),
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization", "Idempotency-Key"],
  maxAge: 7200,
}));

app.post(`/signup`,async (req,res)=>{
    const {username, password, role} = req.body

    try{
        const result = await prisma.user.create({
            data: {
                username:username,
                password:password,
                role:role
            },
        })
        // console.log('result = ',result)
        res.status(201).json(result)
    }catch(error){
        // console.log('error = ',error)
        res.status(500).json({error: "server problem signing up"})
    }
})

app.put(`/login`,async(req,res)=>{
    const {username, password} = req.body
    try{
        const userData = await prisma.user.findUnique({
            where: { 
                username: username,
                password: password,
            },
        })

        console.log('userData = ',userData)

        if(userData === null){
            res.status(404).json({message: 'No account match'})
        }
        else{
            res.status(200).json({userData})
        }
    }catch(error){
        // console.log('error=',error.message)
        res.status(500).json({error: 'server error'})
    }
})

app.get('/items',async(req,res)=>{
    const items = await prisma.item.findMany()
    res.status(200).json(items)
})

app.get('/users',async(req,res)=>{
    const users = await prisma.user.findMany()
    res.status(200).json(users)
})

app.post(`/add-item`,async(req,res)=>{
    const { title, returned, username } = req.body
    try{
        const result = await prisma.item.create({
            data: {
                title,
                returned,
                username,
            },
        })
        res.status(201).json(result)
    }catch(error){
        res.status(500).json({error: 'Unable to login'})
    }
})

app.put('/item/:id',async (req,res)=>{
    const {id} = req.params
    const {title, returned} = req.body

    try{
        const updatedItem = await prisma.item.update({
            where: { item_id: Number(id) || undefined },
            data: { title: title, returned: JSON.parse(returned) },
        })
        res.status(200).json(updatedItem)
    }catch(error){
        console.error(error)
        res.status(404).json({ error: `Item with item_id ${id} does not exist in the database` })
    }
})

app.get('/items/:username',async(req,res)=>{
    const {username} = req.params

    console.log('profile username = ',username)

    const items = await prisma.item.findMany({
        where: {username: username}
    })

    res.status(200).json(items)
})

app.put(`/return-status/item/:id`, async (req, res) => {
  const { id } = req.params

  try {
    const itemData = await prisma.item.findUnique({
        where: { item_id: Number(id) },
    })

    const updatedItem = await prisma.item.update({
        where: { item_id: Number(id) || undefined },
        data: { returned: !itemData?.returned },
    })
    res.status(200).json(updatedItem)
  } catch (error) {
    res.status(404).json({ error: `Item with ID ${id} does not exist in the database` })
  }
})

app.put(`/change-role/:id`, async (req, res) => {
  const { id } = req.params
  const {role} = req.body

  try {
    const updatedUser= await prisma.user.update({
        where: { user_id: Number(id) || undefined },
        data: { role: role},
    })
    res.status(200).json(updatedUser)
  } catch (error) {
    res.status(404).json({ error: `User with ID ${id} does not exist in the database` })
  }
})

app.delete(`/delete/item/:id`, async (req, res) => {
  const { id } = req.params
  const item = await prisma.item.delete({
    where: {
      item_id: Number(id),
    },
  })
  res.status(200).json(item)
})

app.listen(3001, () =>
  console.log('server started'),
)