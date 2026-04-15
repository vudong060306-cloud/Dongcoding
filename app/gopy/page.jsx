 "use client"
 import { useState } from "react"
export default function Gopy() {
const [Gopy, themgopy] = useState("")
const [dsgopy, themDsgopy] = useState([]);
const handleSubmit = (e) => {
    e.preventDefault();
   if (Gopy.trim().length > 0) {
    themDsgopy([...dsgopy, Gopy]);
    themgopy("");
   }
}
const handleDelete = (index) => {
    const dstamco = dsgopy.filter((gopy,i) => i !== index);
    themDsgopy(dstamco);
}
    return (
        <div>
            <h1>Góp ý</h1>
            <form onSubmit={handleSubmit}>
                <input type="text" value={Gopy} onChange={(e) => themgopy
                    (e.target.value)} name="" id="" />
                <button type="submit">Gửi</button>
                
            </form>
            {dsgopy.map((Noidung,index) => (
                <li key={index}>{Noidung} <button onClick={(e)=>handleDelete(index)}>xóa</button></li>
            ))}
            <h3>Gop y da gui</h3>
            <ul>
                <li>noi dung <button>xoa</button></li>
            </ul>
        </div>
    )
}
