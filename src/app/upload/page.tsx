
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import axios, { AxiosError } from "axios";
import Image from "next/image";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Dropzone from "react-dropzone";
import {
  Upload,
  FileText,
  Image as ImageIcon,
  X,
  GripVertical,
  CheckCircle2,
  Sparkles,
  Eye,
  Trash2,
  CloudUpload,
  ShieldCheck,
} from "lucide-react";
import { GlobalWorkerOptions } from "pdfjs-dist";
import type { ApiResponse } from "@/interface";

GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.8.69/pdf.worker.min.mjs";

interface UploadResponse {
  file_url: string;
}

interface PreviewFile {
  id: string;
  file: File;
  preview: string;
}

interface SortablePreviewProps {
  item: PreviewFile;
  index: number;
  onDelete: (index: number) => void;
  onPreview: (index: number) => void;
}

function SortablePreview({
  item,
  index,
  onDelete,
  onPreview,
}: SortablePreviewProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
  };

  const isImage = item.file.type.startsWith("image/");

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative w-48 shrink-0 overflow-hidden rounded-2xl border bg-white shadow-sm transition dark:bg-[#1C1530] ${
        isDragging
          ? "border-purple-500 shadow-xl"
          : "border-gray-200 dark:border-gray-700"
      }`}
    >
      <div className="relative h-56 overflow-hidden bg-gray-100 dark:bg-[#130E1F]">
        {isImage ? (
          <Image
            src={item.preview}
            alt={item.file.name}
            fill
            unoptimized
            className="object-cover"
          />
        ) : (
          <iframe
            src={item.preview}
            title={`PDF preview ${index + 1}`}
            className="pointer-events-none h-full w-full border-0"
          />
        )}

        <div className="absolute left-2 top-2 flex h-8 w-8 items-center justify-center rounded-xl bg-gray-950/75 text-sm font-bold text-white">
          {index + 1}
        </div>

        <div className="absolute right-2 top-2 flex gap-1">
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label="Drag to reorder"
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-gray-950/75 text-white hover:bg-gray-950"
          >
            <GripVertical size={16} />
          </button>

          <button
            type="button"
            onClick={() => onDelete(index)}
            aria-label="Remove file"
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-600 text-white hover:bg-red-700"
          >
            <Trash2 size={15} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onPreview(index)}
          className="absolute bottom-2 right-2 flex items-center gap-1.5 rounded-xl bg-gray-950/75 px-3 py-2 text-xs font-medium text-white transition hover:bg-purple-700"
        >
          <Eye size={14} />
          Preview
        </button>
      </div>

      <div className="p-3">
        <div className="flex items-center gap-2">
          {isImage ? (
            <ImageIcon size={15} className="shrink-0 text-purple-500" />
          ) : (
            <FileText size={15} className="shrink-0 text-purple-500" />
          )}
          <p className="truncate text-xs font-medium text-gray-700 dark:text-gray-200">
            {item.file.name}
          </p>
        </div>

        <p className="mt-1 text-xs text-gray-400">
          {(item.file.size / (1024 * 1024)).toFixed(2)} MB
        </p>
      </div>
    </div>
  );
}

export default function Page() {
  const [campus, setCampus] = useState("");
  const [subject, setSubject] = useState("");
  const [exam, setExam] = useState("");
  const [semester, setSemester] = useState("");
  const [school, setSchool] = useState("");
  const [slot, setSlot] = useState("");
  const [year, setYear] = useState("");
  const [answerKey, setAnswerKey] = useState(false);

  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<PreviewFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isGlobalDragging, setIsGlobalDragging] = useState(false);
  const [zoomIndex, setZoomIndex] = useState<number | null>(null);

  const previewsRef = useRef(previews);

  useEffect(() => {
    previewsRef.current = previews;
  }, [previews]);

  useEffect(() => {
    const onDragEnter = () => setIsGlobalDragging(true);
    const onDragLeave = (event: DragEvent) => {
      if (
        event.clientX <= 0 ||
        event.clientY <= 0 ||
        event.clientX >= window.innerWidth ||
        event.clientY >= window.innerHeight
      ) {
        setIsGlobalDragging(false);
      }
    };
    const onDrop = () => setIsGlobalDragging(false);

    document.addEventListener("dragenter", onDragEnter);
    document.addEventListener("dragleave", onDragLeave);
    document.addEventListener("drop", onDrop);

    return () => {
      document.removeEventListener("dragenter", onDragEnter);
      document.removeEventListener("dragleave", onDragLeave);
      document.removeEventListener("drop", onDrop);
    };
  }, []);

  useEffect(() => {
    return () => {
      previewsRef.current.forEach((item) => {
        URL.revokeObjectURL(item.preview);
      });
    };
  }, []);

  useEffect(() => {
    if (zoomIndex === null) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setZoomIndex(null);
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [zoomIndex]);

  const fileCheckAndSelect = useCallback(
    (acceptedFiles: File[]) => {
      if (!acceptedFiles.length) return;

      const toastId = toast.loading("Checking your files...");

      const MAX_FILE_SIZE = 5 * 1024 * 1024;
      const allowedFile = (file: File) =>
        file.type === "application/pdf" || file.type.startsWith("image/");

      const oversizedFile = acceptedFiles.find(
        (file) => file.size > MAX_FILE_SIZE
      );

      if (oversizedFile) {
        toast.error(
          `"${oversizedFile.name}" exceeds the 5 MB file-size limit.`,
          { id: toastId }
        );
        return;
      }

      const invalidFile = acceptedFiles.find((file) => !allowedFile(file));

      if (invalidFile) {
        toast.error("Only PDF, JPEG, PNG, GIF, BMP and WEBP files are allowed.", {
          id: toastId,
        });
        return;
      }

      const newPdf = acceptedFiles.some(
        (file) => file.type === "application/pdf"
      );

      const existingPdf = files.some(
        (file) => file.type === "application/pdf"
      );

      const existingImages = files.some((file) =>
        file.type.startsWith("image/")
      );

      if (newPdf && acceptedFiles.length > 1) {
        toast.error("Only one PDF can be uploaded at a time.", {
          id: toastId,
        });
        return;
      }

      if (newPdf && existingImages) {
        toast.error("PDFs cannot be uploaded together with images.", {
          id: toastId,
        });
        return;
      }

      if (newPdf && existingPdf) {
        toast.error("Only one PDF is allowed.", { id: toastId });
        return;
      }

      if (!newPdf && existingPdf) {
        toast.error("Images cannot be added after selecting a PDF.", {
          id: toastId,
        });
        return;
      }

      if (files.length + acceptedFiles.length > 10) {
        toast.error("You can upload a maximum of 10 files.", {
          id: toastId,
        });
        return;
      }

      const newPreviews = acceptedFiles.map((file, index) => ({
        id: `${file.name}-${file.lastModified}-${Date.now()}-${index}`,
        file,
        preview: URL.createObjectURL(file),
      }));

      setFiles((previous) => [...previous, ...acceptedFiles]);
      setPreviews((previous) => [...previous, ...newPreviews]);

      toast.success(`${acceptedFiles.length} file(s) added successfully!`, {
        id: toastId,
      });
    },
    [files]
  );

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      fileCheckAndSelect(acceptedFiles);
    },
    [fileCheckAndSelect]
  );

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 10 },
    })
  );

  const handleDndKitDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const oldIndex = previews.findIndex((item) => item.id === active.id);
    const newIndex = previews.findIndex((item) => item.id === over.id);

    if (oldIndex === -1 || newIndex === -1) return;

    setPreviews((previous) => arrayMove(previous, oldIndex, newIndex));
    setFiles((previous) => arrayMove(previous, oldIndex, newIndex));
  };

  const handleDelete = (index: number) => {
    const deletedPreview = previews[index];

    if (deletedPreview) {
      URL.revokeObjectURL(deletedPreview.preview);
    }

    setFiles((previous) => previous.filter((_, i) => i !== index));
    setPreviews((previous) => previous.filter((_, i) => i !== index));

    if (zoomIndex === index) setZoomIndex(null);
    else if (zoomIndex !== null && zoomIndex > index) {
      setZoomIndex(zoomIndex - 1);
    }

    toast.success("File removed.");
  };

  const clearAllFiles = useCallback(() => {
    previews.forEach((item) => URL.revokeObjectURL(item.preview));
    setFiles([]);
    setPreviews([]);
    setZoomIndex(null);
  }, [previews]);

  const handleUpload = async () => {
    if (
      !campus ||
      !subject.trim() ||
      !exam ||
      !semester ||
      !school ||
      !slot.trim() ||
      !year
    ) {
      toast.error("Please fill in all required paper details.");
      return;
    }

    if (files.length === 0) {
      toast.error("Please select at least one file.");
      return;
    }

    const currentYear = Number(year);

    if (
      !Number.isInteger(currentYear) ||
      currentYear < 2000 ||
      currentYear > 2100
    ) {
      toast.error("Please enter a valid year.");
      return;
    }

    const isPdf =
      files.length === 1 && files[0]?.type === "application/pdf";

    const formData = new FormData();

    files.forEach((file) => {
      formData.append("files", file);
    });

    formData.append("campus", campus);
    formData.append("subject", subject.trim());
    formData.append("exam", exam);
    formData.append("semester", semester);
    formData.append("school", school);
    formData.append("slot", slot.trim());
    formData.append("year", year);
    formData.append("answer_key_included", String(answerKey));
    formData.append("isPdf", String(isPdf));

    setIsUploading(true);

    try {
      await toast.promise(
        async () => {
          try {
            await axios.post<ApiResponse<UploadResponse>>(
              "/api/upload",
              formData
            );
            return true;
          } catch (error) {
            if (error instanceof AxiosError) {
              const errorData = error.response?.data as
                | ApiResponse<unknown>
                | undefined;

              throw new Error(
                errorData?.message ?? "Failed to upload papers."
              );
            }

            throw new Error("Failed to upload papers.");
          }
        },
        {
          loading: "Uploading your paper...",
          success: "Papers uploaded successfully!",
          error: (error: Error) => error.message,
        }
      );

      clearAllFiles();
      setCampus("");
      setSubject("");
      setExam("");
      setSemester("");
      setSchool("");
      setSlot("");
      setYear("");
      setAnswerKey(false);
    } finally {
      setIsUploading(false);
    }
  };

  const isFormComplete =
    campus &&
    subject.trim() &&
    exam &&
    semester &&
    school &&
    slot.trim() &&
    year;

  const accept = {
    "image/*": [".jpeg", ".jpg", ".png", ".gif", ".bmp", ".webp"],
    "application/pdf": [".pdf"],
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 dark:bg-[#100B1C] sm:px-6">
      <div className="mx-auto max-w-4xl">
        {/* Page heading */}
        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-purple-700 dark:border-purple-900 dark:bg-purple-950/50 dark:text-purple-300">
            <Sparkles size={14} />
            DSU Academic Repository
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
            Share your{" "}
            <span className="bg-gradient-to-r from-purple-600 to-indigo-500 bg-clip-text text-transparent">
              question papers.
            </span>
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-500 dark:text-gray-400 sm:text-base">
            Help your fellow students prepare better. Upload previous question
            papers and contribute to the DSU student community.
          </p>
        </div>

        {/* Step 1: Paper details */}
        <section className="mb-7 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-[#191326] sm:p-8">
          <div className="mb-7 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
              <FileText size={21} />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                Step 01
              </p>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Paper details
              </h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Tell us a little about the question paper.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="campus"
                className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200"
              >
                DSU Campus <span className="text-red-500">*</span>
              </label>

              <select
                id="campus"
                value={campus}
                onChange={(event) => setCampus(event.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100 dark:border-gray-700 dark:bg-[#100B1C] dark:text-white dark:focus:ring-purple-950"
                required
              >
                <option value="">Choose your campus</option>
                <option value="Main Campus (Harohalli)">
                  Main Campus (Harohalli)
                </option>
                <option value="City Innovation Campus (Kudlu Gate)">
                  City Innovation Campus (Kudlu Gate)
                </option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="subject"
                className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200"
              >
                Subject <span className="text-red-500">*</span>
              </label>

              <input
                id="subject"
                type="text"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="e.g. Data Structures"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 dark:border-gray-700 dark:bg-[#100B1C] dark:text-white dark:focus:ring-purple-950"
                required
              />
            </div>

            <div>
              <label
                htmlFor="exam"
                className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200"
              >
                Examination <span className="text-red-500">*</span>
              </label>

              <select
                id="exam"
                value={exam}
                onChange={(event) => setExam(event.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 dark:border-gray-700 dark:bg-[#100B1C] dark:text-white dark:focus:ring-purple-950"
                required
              >
                <option value="">Select exam</option>
                <option value="Internal Assessment 1">
                  Internal Assessment 1
                </option>
                <option value="Internal Assessment 2">
                  Internal Assessment 2
                </option>
                <option value="Semester End Examination">
                  Semester End Examination
                </option>
                <option value="Model Examination">Model Examination</option>
                <option value="Supplementary Examination">
                  Supplementary Examination
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="semester"
                className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200"
              >
                Semester <span className="text-red-500">*</span>
              </label>

              <select
                id="semester"
                value={semester}
                onChange={(event) => setSemester(event.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 dark:border-gray-700 dark:bg-[#100B1C] dark:text-white dark:focus:ring-purple-950"
                required
              >
                <option value="">Select semester</option>
                {Array.from({ length: 8 }, (_, index) => (
                  <option key={index + 1} value={`Semester ${index + 1}`}>
                    Semester {index + 1}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="school"
                className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200"
              >
                School <span className="text-red-500">*</span>
              </label>

              <select
                id="school"
                value={school}
                onChange={(event) => setSchool(event.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 dark:border-gray-700 dark:bg-[#100B1C] dark:text-white dark:focus:ring-purple-950"
                required
              >
                <option value="">Select school</option>
                <option value="School of Engineering">
                  School of Engineering
                </option>
                <option value="School of Computer Applications">
                  School of Computer Applications
                </option>
                <option value="School of Commerce & Management">
                  School of Commerce & Management
                </option>
                <option value="School of Basic & Applied Sciences">
                  School of Basic & Applied Sciences
                </option>
                <option value="School of Health Sciences">
                  School of Health Sciences
                </option>
                <option value="School of Arts, Design and Humanities">
                  School of Arts, Design and Humanities
                </option>
                <option value="School of Design and Digital Transmedia">
                  School of Design and Digital Transmedia
                </option>
                <option value="School of Law">School of Law</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="slot"
                className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200"
              >
                Slot <span className="text-red-500">*</span>
              </label>

              <input
                id="slot"
                type="text"
                value={slot}
                onChange={(event) => setSlot(event.target.value)}
                placeholder="e.g. A1"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 dark:border-gray-700 dark:bg-[#100B1C] dark:text-white dark:focus:ring-purple-950"
                required
              />
            </div>

            <div>
              <label
                htmlFor="year"
                className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200"
              >
                Examination year <span className="text-red-500">*</span>
              </label>

              <input
                id="year"
                type="number"
                value={year}
                onChange={(event) => setYear(event.target.value)}
                placeholder="e.g. 2026"
                min="2000"
                max="2100"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 dark:border-gray-700 dark:bg-[#100B1C] dark:text-white dark:focus:ring-purple-950"
                required
              />
            </div>
          </div>

          <label className="mt-6 flex cursor-pointer items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-4 transition hover:border-purple-300 dark:border-gray-700 dark:bg-[#100B1C] dark:hover:border-purple-800">
            <input
              type="checkbox"
              checked={answerKey}
              onChange={(event) => setAnswerKey(event.target.checked)}
              className="h-5 w-5 accent-purple-600"
            />

            <div>
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                This paper includes an answer key
              </p>
              <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                Let students know if solutions are included.
              </p>
            </div>
          </label>
        </section>

        {/* Step 2: File upload */}
        <section className="mb-7 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-[#191326] sm:p-8">
          <div className="mb-7 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
              <CloudUpload size={22} />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                Step 02
              </p>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Upload documents
              </h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Add your question paper files below.
              </p>
            </div>
          </div>

          <Dropzone onDrop={onDrop} accept={accept} multiple>
            {({ getRootProps, getInputProps, isDragActive }) => (
              <div
                {...getRootProps()}
                className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition sm:p-12 ${
                  isDragActive || isGlobalDragging
                    ? "border-purple-500 bg-purple-50 dark:bg-purple-950/30"
                    : "border-purple-200 bg-purple-50/50 hover:border-purple-400 hover:bg-purple-50 dark:border-purple-900 dark:bg-purple-950/10 dark:hover:bg-purple-950/30"
                }`}
              >
                <input {...getInputProps()} />

                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/20">
                  <Upload size={28} />
                </div>

                <h3 className="text-base font-bold text-gray-900 dark:text-white">
                  {isDragActive
                    ? "Drop your files here"
                    : "Drag and drop your files"}
                </h3>

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  or{" "}
                  <span className="font-semibold text-purple-600 dark:text-purple-400">
                    browse your device
                  </span>
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {["PDF", "JPG", "PNG", "GIF", "WEBP"].map((type) => (
                    <span
                      key={type}
                      className="rounded-lg border border-purple-100 bg-white px-3 py-1.5 text-xs font-semibold text-purple-700 dark:border-purple-900 dark:bg-[#191326] dark:text-purple-300"
                    >
                      {type}
                    </span>
                  ))}
                </div>

                <p className="mt-5 text-xs text-gray-400">
                  Maximum 5 MB per file · Up to 10 files
                </p>
              </div>
            )}
          </Dropzone>

          <div className="mt-5 flex flex-col gap-3 rounded-2xl bg-gray-50 p-4 dark:bg-[#100B1C] sm:flex-row sm:items-start">
            <ShieldCheck
              size={19}
              className="shrink-0 text-purple-600 dark:text-purple-400"
            />
            <p className="text-xs leading-5 text-gray-500 dark:text-gray-400">
              Your uploaded papers are first reviewed by our team before
              appearing on the website. Please allow some time for the review
              process.
            </p>
          </div>
        </section>

        {/* Step 3: Review files */}
        {previews.length > 0 && (
          <section className="mb-7 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-[#191326] sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                  <CheckCircle2 size={21} />
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                    Step 03
                  </p>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Review your files
                  </h2>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {previews.length} file(s) ready to upload.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={clearAllFiles}
                className="rounded-xl px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50 dark:hover:bg-red-950/30"
              >
                Remove all
              </button>
            </div>

            <div className="mb-5 flex items-center gap-2 rounded-xl bg-purple-50 px-4 py-3 text-xs text-purple-700 dark:bg-purple-950/30 dark:text-purple-300">
              <GripVertical size={16} />
              Drag files to change their order before submitting.
            </div>

            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDndKitDragEnd}
            >
              <SortableContext
                items={previews.map((item) => item.id)}
                strategy={horizontalListSortingStrategy}
              >
                <div className="flex gap-4 overflow-x-auto pb-4">
                  {previews.map((item, index) => (
                    <SortablePreview
                      key={item.id}
                      item={item}
                      index={index}
                      onDelete={handleDelete}
                      onPreview={setZoomIndex}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </section>
        )}

        {/* Submit */}
        <section className="rounded-3xl border border-purple-200 bg-gradient-to-br from-purple-50 to-indigo-50 p-5 dark:border-purple-900/60 dark:from-purple-950/30 dark:to-indigo-950/20 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-purple-600 shadow-sm dark:bg-[#191326] dark:text-purple-300">
              <Sparkles size={23} />
            </div>

            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Ready to contribute?
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-gray-500 dark:text-gray-400">
              Check your details and files once more. Your submission will be
              reviewed by our team before being published.
            </p>

            <button
              type="button"
              onClick={handleUpload}
              disabled={
                isUploading || !files.length || !isFormComplete
              }
              className="mt-7 flex w-full max-w-md items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 px-8 py-4 text-base font-bold text-white shadow-lg shadow-purple-500/20 transition hover:-translate-y-0.5 hover:from-purple-700 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            >
              {isUploading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Uploading your paper...
                </>
              ) : (
                <>
                  <Upload size={19} />
                  Submit question paper
                </>
              )}
            </button>

            <p className="mt-4 text-xs text-gray-400">
              Thank you for contributing to the DSU community!
            </p>
          </div>
        </section>
      </div>

      {/* File preview modal */}
      {zoomIndex !== null && previews[zoomIndex] && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setZoomIndex(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-white shadow-2xl dark:bg-[#191326]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-gray-200 p-4 dark:border-gray-800">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-gray-900 dark:text-white">
                  {previews[zoomIndex].file.name}
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  File preview · {zoomIndex + 1} of {previews.length}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setZoomIndex(null)}
                aria-label="Close preview"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-700 transition hover:bg-gray-200 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700"
              >
                <X size={19} />
              </button>
            </div>

            <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-gray-100 p-3 dark:bg-[#100B1C]">
              {previews[zoomIndex].file.type.startsWith("image/") ? (
                <Image
                  src={previews[zoomIndex].preview}
                  alt={previews[zoomIndex].file.name}
                  width={1200}
                  height={1600}
                  unoptimized
                  className="max-h-[75vh] max-w-full rounded-lg object-contain"
                />
              ) : (
                <iframe
                  src={previews[zoomIndex].preview}
                  title="PDF file preview"
                  className="h-[75vh] w-full rounded-lg border-0 bg-white"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
