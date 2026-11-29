"""
Guppy Dataset Training Pipeline (PyTorch).
Usage: python training/train.py --data_dir ./datasets --epochs 25
"""

import os
import argparse
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader
from torchvision import datasets, transforms
from app.model import GuppyHealthCNN
from app.dataset_config import GUPPY_HEALTH_CLASSES

def train(data_dir: str, epochs: int = 25, batch_size: int = 16, lr: float = 0.001):
    train_dir = os.path.join(data_dir, "train")
    val_dir = os.path.join(data_dir, "val")

    if not os.path.exists(train_dir):
        print(f"Error: Dataset train directory not found at {train_dir}")
        print("Please place Guppy disease images organized in class folders:")
        for c in GUPPY_HEALTH_CLASSES:
            print(f"  - {train_dir}/{c}/")
        return

    transform_train = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.RandomHorizontalFlip(),
        transforms.RandomRotation(15),
        transforms.ColorJitter(brightness=0.1, contrast=0.1),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])

    transform_val = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])

    train_data = datasets.ImageFolder(train_dir, transform=transform_train)
    val_data = datasets.ImageFolder(val_dir, transform=transform_val) if os.path.exists(val_dir) else None

    train_loader = DataLoader(train_data, batch_size=batch_size, shuffle=True)
    val_loader = DataLoader(val_data, batch_size=batch_size, shuffle=False) if val_data else None

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model = GuppyHealthCNN(num_classes=len(GUPPY_HEALTH_CLASSES)).to(device)
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(model.parameters(), lr=lr)

    print(f"Starting training on {device} for {epochs} epochs...")
    for epoch in range(epochs):
        model.train()
        running_loss = 0.0
        correct = 0
        total = 0

        for images, labels in train_loader:
            images, labels = images.to(device), labels.to(device)
            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()

            running_loss += loss.item() * images.size(0)
            _, predicted = outputs.max(1)
            total += labels.size(0)
            correct += predicted.eq(labels).sum().item()

        epoch_loss = running_loss / total
        epoch_acc = correct / total
        print(f"Epoch [{epoch+1}/{epochs}] - Loss: {epoch_loss:.4f} - Acc: {epoch_acc*100:.2f}%")

    out_model_path = os.path.join(os.path.dirname(__file__), "..", "models", "guppy_classifier_v1.pth")
    torch.save(model.state_dict(), out_model_path)
    print(f"Model saved to {out_model_path}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--data_dir", type=str, default="./datasets")
    parser.add_argument("--epochs", type=int, default=25)
    args = parser.parse_args()
    train(args.data_dir, args.epochs)
