// Load and display data from the JSON file
document.addEventListener('DOMContentLoaded', function() {
    loadGradesData();
    addAnimations();
    addInteractiveFeatures();
});

async function loadGradesData() {
    try {
        const response = await fetch('planilha.json');
        const data = await response.json();
        
        populateGradesTable(data);
        updateSummaryCards(data);
        setupMotivationalMessages(data);
    } catch (error) {
        console.error('Erro ao carregar os dados:', error);
        showErrorMessage();
    }
}

function populateGradesTable(data) {
    const tableBody = document.getElementById('gradesTableBody');
    tableBody.innerHTML = '';
    
    data.forEach((row, index) => {
        // Skip empty rows
        if (!row['Funcoes Biologicas CEP IV - Avaliação']) {
            return;
        }
        
        const tr = document.createElement('tr');
        tr.className = 'fade-in';
        tr.style.animationDelay = `${index * 0.1}s`;
        
        const avaliacao = row['Funcoes Biologicas CEP IV - Avaliação'] || '-';
        const nota = row['Unnamed: 1'] || '-';
        const notaFinal = row['Nota Final (arred. 0,76)'] || '-';
        const faltam = row['Faltam para 14'] || '-';
        const situacao = row['Situação'] || 'Sem dados';
        
        // Determine status class
        let statusClass = 'status-no-data';
        if (situacao === 'Aprovado') {
            statusClass = 'status-approved';
        } else if (situacao === 'Em progresso') {
            statusClass = 'status-progress';
        }
        
        // Remove mensagem de incentivo da tabela - será exibida apenas no final
        tr.innerHTML = `
            <td><strong>${avaliacao}</strong></td>
            <td>${nota}</td>
            <td>${notaFinal}</td>
            <td>${faltam}</td>
            <td><span class="${statusClass}">${situacao}</span></td>
        `;
        
        // Adicionar interatividade ao hover
        tr.addEventListener('mouseenter', function() {
            this.style.backgroundColor = '#f0f8ff';
            this.style.transform = 'scale(1.02)';
            this.style.transition = 'all 0.3s ease';
        });
        
        tr.addEventListener('mouseleave', function() {
            this.style.backgroundColor = '';
            this.style.transform = 'scale(1)';
        });
        
        // Adicionar click para destacar linha
        tr.addEventListener('click', function() {
            // Remove destaque de outras linhas
            document.querySelectorAll('.grades-table tbody tr').forEach(row => {
                row.classList.remove('highlighted');
            });
            // Adiciona destaque à linha clicada
            this.classList.add('highlighted');
        });
        
        tableBody.appendChild(tr);
    });
}

function updateSummaryCards(data) {
    // Find specific rows for summary
    const aprovadoRow = data.find(row => row['Funcoes Biologicas CEP IV - Avaliação'] === 'Aprovado?');
    const mediaFinalRow = data.find(row => row['Funcoes Biologicas CEP IV - Avaliação'] === 'Média Final');
    const totalNPCRow = data.find(row => row['Funcoes Biologicas CEP IV - Avaliação'] === 'Total (NPC I + NPC II)');
    
    // Update general status
    const generalStatusElement = document.getElementById('generalStatus');
    if (aprovadoRow && aprovadoRow['Unnamed: 1'] === 'Sim') {
        generalStatusElement.textContent = 'APROVADO ✅';
        generalStatusElement.parentElement.className = 'summary-card approved';
    } else {
        generalStatusElement.textContent = 'EM PROGRESSO 📚';
        generalStatusElement.parentElement.className = 'summary-card progress';
    }
    
    // Update final grade
    const finalGradeElement = document.getElementById('finalGrade');
    if (mediaFinalRow && mediaFinalRow['Nota Final (arred. 0,76)']) {
        finalGradeElement.textContent = mediaFinalRow['Nota Final (arred. 0,76)'];
    } else {
        finalGradeElement.textContent = 'N/A';
    }
    
    // Update total NPC
    const totalNPCElement = document.getElementById('totalNPC');
    if (totalNPCRow && totalNPCRow['Nota Final (arred. 0,76)']) {
        totalNPCElement.textContent = totalNPCRow['Nota Final (arred. 0,76)'];
        if (parseFloat(totalNPCRow['Nota Final (arred. 0,76)']) >= 14) {
            totalNPCElement.parentElement.className = 'summary-card approved';
        }
    } else {
        totalNPCElement.textContent = 'N/A';
    }
}

function setupMotivationalMessages(data) {
    // Coletar todas as mensagens de motivação
    const motivationalMessages = data
        .filter(row => row['Mensagem de incentivo'] && row['Mensagem de incentivo'].trim() !== '')
        .map(row => row['Mensagem de incentivo']);
    
    // Remover duplicatas
    const uniqueMessages = [...new Set(motivationalMessages)];
    
    // Criar seção de mensagens motivacionais no final
    createMotivationalSection(uniqueMessages);
}

function createMotivationalSection(messages) {
    // Encontrar a seção de motivação existente e substituir
    const existingMotivationSection = document.querySelector('.motivation-section');
    if (existingMotivationSection) {
        existingMotivationSection.remove();
    }
    
    // Criar nova seção de mensagens motivacionais
    const motivationSection = document.createElement('section');
    motivationSection.className = 'motivation-section final-messages';
    
    let messagesHTML = '';
    messages.forEach((message, index) => {
        messagesHTML += `
            <div class="motivation-card" data-message-index="${index}">
                <p class="motivation-text">${message}</p>
            </div>
        `;
    });
    
    motivationSection.innerHTML = `
        <div class="motivation-content">
            <h3>Mensagens de Motivação</h3>
            <p class="motivation-intro">Aqui estão suas mensagens personalizadas de incentivo baseadas no seu progresso:</p>
            <div class="motivation-cards-container">
                ${messagesHTML}
            </div>
            <div class="anatomical-decoration">
                <img src="chalk_skeleton.png" alt="Desenho anatômico do esqueleto" class="anatomy-img skeleton">
            </div>
        </div>
    `;
    
    // Inserir antes do footer
    const footer = document.querySelector('.footer');
    footer.parentNode.insertBefore(motivationSection, footer);
    
    // Adicionar interatividade às mensagens
    addMotivationInteractivity();
}

function addMotivationInteractivity() {
    const motivationCards = document.querySelectorAll('.motivation-card');
    
    motivationCards.forEach((card, index) => {
        // Animação de entrada escalonada
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'all 0.6s ease';
        
        setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 200);
        
        // Efeitos de hover
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px) scale(1.02)';
            this.style.boxShadow = '0 15px 40px rgba(0, 0, 0, 0.15)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
            this.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.1)';
        });
        
        // Click para destacar
        card.addEventListener('click', function() {
            // Remove destaque de outros cards
            motivationCards.forEach(c => c.classList.remove('highlighted'));
            // Adiciona destaque ao card clicado
            this.classList.add('highlighted');
            
            // Efeito de pulso
            this.style.animation = 'pulse 0.6s ease-in-out';
            setTimeout(() => {
                this.style.animation = '';
            }, 600);
        });
    });
}

function showErrorMessage() {
    const tableBody = document.getElementById('gradesTableBody');
    tableBody.innerHTML = `
        <tr>
            <td colspan="5" style="text-align: center; padding: 30px; color: #e74c3c;">
                <strong>Erro ao carregar os dados. Tente recarregar a página.</strong>
            </td>
        </tr>
    `;
}

function addAnimations() {
    // Add scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe all sections
    document.querySelectorAll('section').forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(30px)';
        section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(section);
    });
    
    // Add hover effects to anatomy images
    document.querySelectorAll('.anatomy-img').forEach(img => {
        img.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.2) rotate(5deg)';
        });
        
        img.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1) rotate(0deg)';
        });
    });
}

function addInteractiveFeatures() {
    // Add click effect to summary cards
    document.querySelectorAll('.summary-card').forEach(card => {
        card.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
            
            // Adicionar efeito de brilho
            this.style.boxShadow = '0 0 20px rgba(102, 126, 234, 0.5)';
            setTimeout(() => {
                this.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.1)';
            }, 1000);
        });
    });
    
    // Adicionar filtro de busca interativo
    addSearchFilter();
    
    // Adicionar botão de toggle para modo escuro
    addDarkModeToggle();
    
    // Adicionar contador de progresso animado
    addProgressCounter();
}

function addSearchFilter() {
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = 'Buscar avaliação...';
    searchInput.id = 'searchInput';
    searchInput.style.cssText = `
        width: 100%;
        max-width: 300px;
        padding: 12px 20px;
        border: 2px solid #ddd;
        border-radius: 25px;
        font-size: 14px;
        margin-bottom: 20px;
        transition: all 0.3s ease;
        background: white;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    `;
    
    searchInput.addEventListener('focus', function() {
        this.style.borderColor = '#667eea';
        this.style.boxShadow = '0 0 15px rgba(102, 126, 234, 0.3)';
    });
    
    searchInput.addEventListener('blur', function() {
        this.style.borderColor = '#ddd';
        this.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    });
    
    searchInput.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase();
        const rows = document.querySelectorAll('.grades-table tbody tr');
        
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            if (text.includes(searchTerm)) {
                row.style.display = '';
                row.style.animation = 'fadeIn 0.3s ease';
            } else {
                row.style.display = 'none';
            }
        });
    });
    
    // Adicionar o input à seção de notas
    const gradesSection = document.querySelector('.grades-section');
    gradesSection.insertBefore(searchInput, gradesSection.querySelector('.table-container'));
}

function addDarkModeToggle() {
    const toggleButton = document.createElement('button');
    toggleButton.innerHTML = '🌙';
    toggleButton.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        border: none;
        background: rgba(255, 255, 255, 0.9);
        font-size: 20px;
        cursor: pointer;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        transition: all 0.3s ease;
        z-index: 1000;
    `;
    
    toggleButton.addEventListener('click', function() {
        document.body.classList.toggle('dark-mode');
        this.innerHTML = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
    });
    
    document.body.appendChild(toggleButton);
}

function addProgressCounter() {
    // Adicionar contador de progresso animado aos cards de resumo
    const progressCards = document.querySelectorAll('.summary-card');
    
    progressCards.forEach(card => {
        const gradeText = card.querySelector('.grade-text, .status-text');
        if (gradeText && !isNaN(parseFloat(gradeText.textContent))) {
            const finalValue = parseFloat(gradeText.textContent);
            let currentValue = 0;
            const increment = finalValue / 50; // 50 steps
            
            gradeText.textContent = '0';
            
            const counter = setInterval(() => {
                currentValue += increment;
                if (currentValue >= finalValue) {
                    gradeText.textContent = finalValue.toFixed(1);
                    clearInterval(counter);
                } else {
                    gradeText.textContent = currentValue.toFixed(1);
                }
            }, 30);
        }
    });
}

// Utility function to format grades
function formatGrade(grade) {
    if (grade === null || grade === undefined || grade === '') {
        return '-';
    }
    
    if (typeof grade === 'number') {
        return grade.toFixed(1);
    }
    
    return grade.toString();
}

// Function to calculate progress percentage
function calculateProgress(current, target) {
    if (!current || !target) return 0;
    return Math.min((current / target) * 100, 100);
}

