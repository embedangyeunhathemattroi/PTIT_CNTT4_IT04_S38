import { createAsyncThunk, createSlice} from "@reduxjs/toolkit"
import axios from "axios"
import type { Book } from "../../components/types"
export const getAllBook = createAsyncThunk("getallbook", async ()=>{
    try {
        const res = await axios.get("http://localhost:8080/books")
        return res.data
    } catch (error) {
        console.log(error);   
    }
}
)
export const addBook = createAsyncThunk("addbook", async (newbook:Book)=>{
    try {
        const res = await axios.post("http://localhost:8080/books", newbook)
        return res.data
    } catch (error) {
        console.log(error);   
    }
}
)
export const deleteBook = createAsyncThunk("deleteBook", async (id:string)=>{
    try {
        await axios.delete(`http://localhost:8080/books/${id}`, )
        return id
    } catch (error) {
        console.log(error);   
    }
}
)
export const editBook = createAsyncThunk("editBoook", async (newbook:Book)=>{
    try {
        const res = await axios.put(`http://localhost:8080/books/${newbook.id}`, newbook)
        return res.data
    } catch (error) {
        console.log(error);   
    }
}
)
const bookslict = createSlice({
    name:"book",
    initialState:{
        books:[],
        loadding:true
    },
    reducers:{},
    extraReducers:(build)=>{
        build
        .addCase(getAllBook.fulfilled,(state,action)=>{
            state.loadding=false
            state.books = action.payload 
        })
        .addCase(addBook.fulfilled,(state,action)=>{
            state.loadding=false
            state.books.push(action.payload)
        })
        .addCase(deleteBook.fulfilled,(state,action)=>{
            state.loadding=false
            const idx = state.books.findIndex((item:Book)=>item.id === action.payload)
            state.books.splice(idx,1)
        })
        .addCase(editBook.fulfilled,(state,action)=>{
     
            state.loadding=false
            const idx = state.books.findIndex((item:Book)=>item.id === action.payload.id)
            state.books[idx] = action.payload
            console.log(state.books);
            
        })
    }
})
export default bookslict.reducer