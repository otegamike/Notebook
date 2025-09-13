
const env= require("dotenv");
env.config();

const {MongoClient} = require("mongodb");
const express = require("express");
const fs= require("fs");
const path = require("path");
const livereload = require("livereload");
const connectLivereload = require("connect-livereload");


const app = express();
const PORT = process.env.PORT || 3000;

const client = new MongoClient(process.env.CONNECTIONSTRING) ;
const db = client.db("Note");
const Collection = db.collection('NoteCollection');


const liveReloadServer = livereload.createServer();
liveReloadServer.watch(path.join(__dirname, "public"));

liveReloadServer.server.once("connection", () => {
    setTimeout(() => {
      liveReloadServer.refresh("/");
    }, 100);
  });

app.use(connectLivereload()); 

app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));
const userFiles = path.join(__dirname, "user.json");
const noteFiles = path.join(__dirname, "notes.json")



app.get(["/notebook", "/notes"], (req, res) => {
    res.sendFile(path.join(__dirname, "public", "Notebook", "notes.html"));
});

app.get("/getNotes" , async (req , res) => {
    
     const connect  = await client.connect(); 
        console.log("Connected to mongoDb");

    if (connect) { 

          const notes = await Collection.find().toArray();

       // const data = fs.readFileSync(noteFiles);
       // const notes= JSON.parse(data);
       res.json(notes);
       console.log(notes);
    }

    else {res.json([])}
})

app.post("/delNote", async (req , res) => {
    const id = req.body.id;
    //let notes = [];

    const connect = await client.connect();

    if (connect) {
        //const data = fs.readFileSync(noteFiles);
       // notes = JSON.parse(data);

        //notes = notes.filter( note => note.id !== id)

        const del = await Collection.deleteOne({id : id});

       // fs.writeFileSync(noteFiles , JSON.stringify(notes, null , 2));
       if (del) {
       res.status(201).json([]);
        console.log(`note ${id} has been deleted`) }
       else {
        res.json([]) ;
        console.log("Couldn't delete file") ;
       } 
    }
})

app.post("/editNote" , async (req , res) => {
   const {nId, id , title , content , createTime} = req.body ;
    //let notes = [];

   const connect = client.connect();

    if (connect) {
       // const data = fs.readFileSync(noteFiles);
       // notes = JSON.parse(data)

        const newObj = {id: nId, title: title, content: content, createTime: createTime} ;
        /*const index = notes.findIndex(note => note.id ===id);
        if (index !== -1) { 
            notes[index] = newObj ;
        } */
        
        const update = await Collection.updateOne({id : id} , {$set : {id: nId, title: title, content: content, createTime: createTime} } );
        if (update) {
            //fs.writeFileSync(noteFiles, JSON.stringify(notes , null , 2));
             res.status(200).json([]);
             console.log(`note ${id} has been edited`);
             console.log(newObj) ; }
        else {
             console.log("Could not delete note");
        }     
        
    }
})

app.post("/newNote", async (req , res) => {
    const { title, content, createTime} = req.body ;
   //let notes = [] ;

    const connect = client.connect();

    if (connect) {
      /*  const data = fs.readFileSync(noteFiles);
        notes = JSON.parse(data) ;*/

        const lastNote = await Collection.findOne({} , {sort: {id : -1 }}  );
        const lastNoteId = lastNote.id;
        const id = lastNoteId + 1;
    

        const newNote = { id , title , content , createTime}; 
        const insertNote = await Collection.insertOne({ id , title , content , createTime});

        //notes.push(newNote) ;
        //fs.writeFileSync(noteFiles, JSON.stringify(notes, null, 2));

        if (insertNote) {
             res.status(201).json(newNote);
             console.log(JSON.stringify(newNote));
        }
        else { console.log("Couldn't save new file")}
    }

})


app.listen(PORT, () => {
    console.log(`server is running on http://localhost:${PORT}!`) ;
})