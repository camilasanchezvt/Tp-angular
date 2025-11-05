import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms'; 
import { CommonModule } from '@angular/common'; 
import { PostService } from '../services/post'; 
import { Post } from '../models/post'; 

@Component({
  selector: 'app-post-list', 
  standalone: true,
  imports: [FormsModule, CommonModule], 
  templateUrl: './post-list.component.html', 
  styleUrl: './post-list.component.css' 
})
export class PostListComponent implements OnInit {
  posts: Post[] = [];
  selectedPost: Post | null = null;
  newPost: Post = { 
    userId: 1, 
    id: 0, 
    title: '', 
    body: ''
  };
  
  isEditModalVisible: boolean = false;
  isDeleteModalVisible: boolean = false; 
  private currentMockId = 101; 

  constructor(private postService: PostService) { }

  ngOnInit(): void {
    this.loadPosts();
  }
 //controles de modales
  selectPostToEdit(post: Post): void {
    this.selectedPost = {...post}; 
    this.isEditModalVisible = true;
    this.isDeleteModalVisible = false;
  }

  selectPostToDelete(post: Post): void {
    this.selectedPost = {...post}; 
    this.isDeleteModalVisible = true;
    this.isEditModalVisible = false;
  }

  closeModals(): void {
    this.isEditModalVisible = false;
    this.isDeleteModalVisible = false;
    this.selectedPost = null;
  }

  // crud
  loadPosts(): void {
    this.postService.getAllPosts().subscribe({
        next: (data: Post[]) => {
            this.posts = data; 
        },
        error: (err: any) => {
            console.error('ERROR CRÍTICO: No se pudieron cargar los posts.', err);
            this.posts = [
                { id: 999, userId: 1, title: 'Post de Prueba (Fallo de API)', body: 'Verifica tu conexión y app.config.ts' }
            ];
        }
    });
  }

  addPost(): void {
    if (!this.newPost.title || !this.newPost.body) {
      alert("Por favor, rellena el título y el cuerpo.");
      return;
    }

    this.postService.addPost(this.newPost).subscribe({
      next: (res: Post) => { 
        const addedPost: Post = {
          ...this.newPost,
          id: this.currentMockId++ 
        };
        this.posts = [...this.posts, addedPost]; 
        
        alert(`Post agregado con ID simulado: ${addedPost.id}`);
        this.newPost = { userId: 1, id: 0, title: '', body: '' }; 
      },
      error: (err: any) => console.error('Error al agregar post:', err)
    });
  }

  updateSelectedPost(): void {
    if (this.selectedPost && this.selectedPost.id) { 
        this.postService.updatePost(this.selectedPost.id, this.selectedPost).subscribe({
            next: (res: any) => {
                alert(`Post ${this.selectedPost!.id} actualizado.`); 
                const updatedPost = this.selectedPost!; 
                this.posts = this.posts.map(p => 
                    p.id === updatedPost.id ? updatedPost : p
                );
                this.closeModals();
            },
            error: (err: any) => {
                console.error('Error al actualizar post:', err);
                this.closeModals(); 
            }
        });
    }
  }

  deleteSelectedPost(): void {
    if (this.selectedPost && this.selectedPost.id) { 
      const postIdToDelete = this.selectedPost.id;
      
      this.postService.deletePost(postIdToDelete).subscribe({
        next: () => console.log(`DELETE successful for ID: ${postIdToDelete}.`),
        error: (err: any) => console.error(`Error during DELETE for ID ${postIdToDelete}. Continuing local deletion.`, err)
      });
      this.posts = this.posts.filter(p => p.id !== postIdToDelete); 
      alert(`Post ${postIdToDelete} borrado de la lista.`);
      this.closeModals(); 
    }
  }
}